package com.researchportal.backend;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = {
        PosterController.class,
        EvaluationAssignmentController.class,
        EvaluationScoreController.class,
        EvaluationCriterionController.class,
        PosterRankingController.class
})
@Import({
        SecurityConfig.class,
        CurrentUserService.class,
        UserIdentityService.class,
        PosterService.class,
        EvaluationAssignmentService.class,
        EvaluationScoreService.class,
        EvaluationCriterionService.class,
        PosterRankingService.class
})
class EvaluationSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    @MockitoBean
    private UserProfileRepository userProfileRepository;

    @MockitoBean
    private PosterRepository posterRepository;

    @MockitoBean
    private EvaluatorRepository evaluatorRepository;

    @MockitoBean
    private StudentRepository studentRepository;

    @MockitoBean
    private EvaluationAssignmentRepository assignmentRepository;

    @MockitoBean
    private EvaluationScoreRepository scoreRepository;

    @MockitoBean
    private EvaluationCriterionRepository criterionRepository;

    private static final UUID STUDENT_SUB = UUID.fromString("11111111-1111-1111-1111-111111111111");
    private static final UUID EVAL_A_SUB  = UUID.fromString("22222222-2222-2222-2222-222222222222");
    private static final UUID EVAL_B_SUB  = UUID.fromString("33333333-3333-3333-3333-333333333333");
    private static final UUID ADMIN_SUB   = UUID.fromString("44444444-4444-4444-4444-444444444444");

    private Evaluator evalA;
    private Evaluator evalB;
    private Poster poster1;
    private EvaluationAssignment assignmentForA;
    private EvaluationCriterion criterion1;

    @BeforeEach
    void setUp() {
        evalA = new Evaluator();
        ReflectionTestUtils.setField(evalA, "id", 10L);
        evalA.setFullName("Dr. Alice");
        evalA.setEmail("alice@uni.edu");

        evalB = new Evaluator();
        ReflectionTestUtils.setField(evalB, "id", 20L);
        evalB.setFullName("Dr. Bob");
        evalB.setEmail("bob@uni.edu");

        poster1 = new Poster();
        ReflectionTestUtils.setField(poster1, "id", 100L);
        poster1.setTitle("Quantum Error Correction");
        poster1.setAbstractText("Fault-tolerant qubits");
        poster1.setAuthorName("Student One");
        poster1.setDepartment("Physics");
        poster1.setStatus("SUBMITTED");

        assignmentForA = new EvaluationAssignment();
        ReflectionTestUtils.setField(assignmentForA, "id", 500L);
        assignmentForA.setPoster(poster1);
        assignmentForA.setEvaluator(evalA);
        assignmentForA.setStatus("PENDING");

        criterion1 = new EvaluationCriterion();
        ReflectionTestUtils.setField(criterion1, "id", 1L);
        criterion1.setName("Clarity");
        criterion1.setMaxMarks(10);
        criterion1.setWeightage(new BigDecimal("100.00"));

        UserProfile studentProfile = new UserProfile();
        studentProfile.setSupabaseUserId(STUDENT_SUB);
        studentProfile.setRole("STUDENT");

        UserProfile evalAProfile = new UserProfile();
        evalAProfile.setSupabaseUserId(EVAL_A_SUB);
        evalAProfile.setRole("EVALUATOR");
        evalAProfile.setEvaluator(evalA);

        UserProfile evalBProfile = new UserProfile();
        evalBProfile.setSupabaseUserId(EVAL_B_SUB);
        evalBProfile.setRole("EVALUATOR");
        evalBProfile.setEvaluator(evalB);

        UserProfile adminProfile = new UserProfile();
        adminProfile.setSupabaseUserId(ADMIN_SUB);
        adminProfile.setRole("ADMIN");

        when(userProfileRepository.findById(STUDENT_SUB)).thenReturn(Optional.of(studentProfile));
        when(userProfileRepository.findById(EVAL_A_SUB)).thenReturn(Optional.of(evalAProfile));
        when(userProfileRepository.findById(EVAL_B_SUB)).thenReturn(Optional.of(evalBProfile));
        when(userProfileRepository.findById(ADMIN_SUB)).thenReturn(Optional.of(adminProfile));

        when(jwtDecoder.decode("student-token")).thenReturn(fakeJwt(STUDENT_SUB, "admin"));
        when(jwtDecoder.decode("eval-a-token")).thenReturn(fakeJwt(EVAL_A_SUB, "evaluator"));
        when(jwtDecoder.decode("eval-b-token")).thenReturn(fakeJwt(EVAL_B_SUB, "evaluator"));
        when(jwtDecoder.decode("admin-token")).thenReturn(fakeJwt(ADMIN_SUB, "admin"));
    }

    private Jwt fakeJwt(UUID sub, String spoofedUserMetadataRole) {
        return Jwt.withTokenValue("mock-token")
                .header("alg", "RS256")
                .subject(sub.toString())
                .claim("user_metadata", Map.of("role", spoofedUserMetadataRole))
                .issuedAt(Instant.now())
                .expiresAt(Instant.now().plusSeconds(3600))
                .build();
    }

    @Test
    void unauthenticatedRequest_returns401() throws Exception {
        mockMvc.perform(get("/api/assignments/my/pending"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void studentWithSpoofedAdminUserMetadata_cannotAccessAdminEndpoint() throws Exception {
        // user_metadata claims "admin", but server user_profiles says STUDENT -> 403
        mockMvc.perform(get("/api/assignments")
                        .header("Authorization", "Bearer student-token"))
                .andExpect(status().isForbidden());
    }

    @Test
    void evaluatorCannotAccessAdminEndpoints() throws Exception {
        mockMvc.perform(get("/api/assignments/pending")
                        .header("Authorization", "Bearer eval-a-token"))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/assignments")
                        .param("posterId", "100")
                        .param("evaluatorId", "10")
                        .header("Authorization", "Bearer eval-a-token"))
                .andExpect(status().isForbidden());
    }

    @Test
    void evaluatorSeesOnlyOwnPendingAssignments() throws Exception {
        when(assignmentRepository.findByEvaluatorIdAndStatus(10L, "PENDING"))
                .thenReturn(List.of(assignmentForA));
        when(assignmentRepository.findByEvaluatorIdAndStatus(20L, "PENDING"))
                .thenReturn(List.of());

        mockMvc.perform(get("/api/assignments/my/pending")
                        .header("Authorization", "Bearer eval-a-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(500));

        mockMvc.perform(get("/api/assignments/my/pending")
                        .header("Authorization", "Bearer eval-b-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void evaluatorCanAccessOwnSummaryAndCriteria_whileUnauthenticatedGets401() throws Exception {
        when(evaluatorRepository.existsById(10L)).thenReturn(true);
        when(assignmentRepository.findByEvaluatorId(10L)).thenReturn(List.of(assignmentForA));
        when(criterionRepository.findAll()).thenReturn(List.of(criterion1));

        mockMvc.perform(get("/api/assignments/my/summary"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/criteria"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/assignments/my/summary")
                        .header("Authorization", "Bearer eval-a-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.evaluatorId").value(10))
                .andExpect(jsonPath("$.totalAssignments").value(1))
                .andExpect(jsonPath("$.pendingAssignments").value(1));

        mockMvc.perform(get("/api/criteria")
                        .header("Authorization", "Bearer eval-a-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void evaluatorBCannotScoreOrCompleteEvaluatorAsAssignment() throws Exception {
        when(assignmentRepository.findById(500L)).thenReturn(Optional.of(assignmentForA));

        mockMvc.perform(post("/api/scores")
                        .param("assignmentId", "500")
                        .param("criterionId", "1")
                        .param("marksAwarded", "9")
                        .header("Authorization", "Bearer eval-b-token"))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/assignments/500/evaluate")
                        .header("Authorization", "Bearer eval-b-token"))
                .andExpect(status().isForbidden());
    }

    @Test
    void fullWorkflow_studentSubmits_adminAssigns_evaluatorScoresAndCompletes() throws Exception {
        // 1. Student submits poster -> saved with SUBMITTED
        when(posterRepository.save(any(Poster.class))).thenAnswer(inv -> {
            Poster p = inv.getArgument(0);
            ReflectionTestUtils.setField(p, "id", 100L);
            return p;
        });

        mockMvc.perform(post("/api/posters")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Quantum Error Correction\",\"abstractText\":\"Fault-tolerant qubits\",\"authorName\":\"Student One\",\"department\":\"Physics\"}")
                        .header("Authorization", "Bearer student-token"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("SUBMITTED"));

        // 2. Admin assigns poster 100 to Evaluator A (10)
        when(posterRepository.findById(100L)).thenReturn(Optional.of(poster1));
        when(evaluatorRepository.findById(10L)).thenReturn(Optional.of(evalA));
        when(assignmentRepository.existsByPosterIdAndEvaluatorId(100L, 10L)).thenReturn(false);
        when(assignmentRepository.save(any(EvaluationAssignment.class))).thenAnswer(inv -> {
            EvaluationAssignment a = inv.getArgument(0);
            if (a.getId() == null) {
                ReflectionTestUtils.setField(a, "id", 500L);
            }
            return a;
        });

        mockMvc.perform(post("/api/assignments")
                        .param("posterId", "100")
                        .param("evaluatorId", "10")
                        .header("Authorization", "Bearer admin-token"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(500))
                .andExpect(jsonPath("$.status").value("PENDING"));

        // 3. Evaluator A sees it, scores it, and marks evaluated
        when(assignmentRepository.findById(500L)).thenReturn(Optional.of(assignmentForA));
        when(criterionRepository.findById(1L)).thenReturn(Optional.of(criterion1));
        when(scoreRepository.existsByAssignmentIdAndCriterionId(500L, 1L)).thenReturn(false);
        when(scoreRepository.save(any(EvaluationScore.class))).thenAnswer(inv -> {
            EvaluationScore s = inv.getArgument(0);
            ReflectionTestUtils.setField(s, "id", 900L);
            return s;
        });

        mockMvc.perform(post("/api/scores")
                        .param("assignmentId", "500")
                        .param("criterionId", "1")
                        .param("marksAwarded", "8.5")
                        .param("comments", "Great work")
                        .header("Authorization", "Bearer eval-a-token"))
                .andExpect(status().isCreated());

        mockMvc.perform(patch("/api/assignments/500/evaluate")
                        .header("Authorization", "Bearer eval-a-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EVALUATED"));
    }

    @Test
    void evaluatorCanReadCriteria() throws Exception {
        when(criterionRepository.findAll()).thenReturn(List.of(criterion1));

        mockMvc.perform(get("/api/criteria")
                        .header("Authorization", "Bearer eval-a-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Research Quality"));
    }

    @Test
    void studentCanReadRankings() throws Exception {
        when(assignmentRepository.findByStatus("EVALUATED")).thenReturn(List.of());

        mockMvc.perform(get("/api/rankings")
                        .header("Authorization", "Bearer student-token"))
                .andExpect(status().isOk());
    }

    @Test
    void evaluatorWithoutProfile_autoProvisionsByVerifiedEmail() throws Exception {
        UUID newSub = UUID.fromString("99999999-9999-9999-9999-999999999999");
        Jwt newJwt = Jwt.withTokenValue("new-eval-token")
                .header("alg", "RS256")
                .subject(newSub.toString())
                .claim("email", "eval.a@example.com")
                .issuedAt(Instant.now())
                .expiresAt(Instant.now().plusSeconds(3600))
                .build();
        when(jwtDecoder.decode("new-eval-token")).thenReturn(newJwt);
        when(userProfileRepository.findById(newSub)).thenReturn(Optional.empty());
        when(evaluatorRepository.findByEmailIgnoreCase("eval.a@example.com")).thenReturn(Optional.of(evalA));
        when(userProfileRepository.findByEvaluatorId(evalA.getId())).thenReturn(Optional.empty());
        when(userProfileRepository.save(any(UserProfile.class))).thenAnswer(inv -> inv.getArgument(0));
        when(assignmentRepository.findByEvaluatorIdAndStatus(evalA.getId(), "PENDING"))
                .thenReturn(List.of(assignmentForA));

        mockMvc.perform(get("/api/assignments/my/pending")
                        .header("Authorization", "Bearer new-eval-token"))
                .andExpect(status().isOk());
    }

    @Test
    void unregisteredUser_isDeniedAccessToEvaluatorEndpoints() throws Exception {
        UUID unknownSub = UUID.fromString("88888888-8888-8888-8888-888888888888");
        Jwt unknownJwt = Jwt.withTokenValue("unknown-token")
                .header("alg", "RS256")
                .subject(unknownSub.toString())
                .claim("email", "stranger@unknown.com")
                .issuedAt(Instant.now())
                .expiresAt(Instant.now().plusSeconds(3600))
                .build();
        when(jwtDecoder.decode("unknown-token")).thenReturn(unknownJwt);
        when(userProfileRepository.findById(unknownSub)).thenReturn(Optional.empty());
        when(evaluatorRepository.findByEmailIgnoreCase("stranger@unknown.com")).thenReturn(Optional.empty());
        when(studentRepository.findByEmailIgnoreCase("stranger@unknown.com")).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/assignments/my/pending")
                        .header("Authorization", "Bearer unknown-token"))
                .andExpect(status().isForbidden());
    }
}

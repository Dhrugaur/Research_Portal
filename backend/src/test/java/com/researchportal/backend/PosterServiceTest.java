package com.researchportal.backend;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PosterServiceTest {

    @Mock
    private PosterRepository posterRepository;

    @InjectMocks
    private PosterService posterService;

    @Test
    void createPoster_setsSubmittedWhenStatusIsOmitted() {
        Poster input = new Poster();
        input.setTitle("Quantum Error Correction");
        input.setAbstractText("A study on fault-tolerant qubits.");
        input.setAuthorName("Alice Johnson");
        input.setDepartment("Physics");
        input.setStatus(null);

        when(posterRepository.save(any(Poster.class))).thenAnswer(inv -> inv.getArgument(0));

        Poster saved = posterService.createPoster(input);
        assertEquals("SUBMITTED", saved.getStatus());
    }

    @Test
    void createPoster_ignoresClientSuppliedStatusAndForcesSubmitted() {
        for (String attemptedStatus : new String[]{"ACCEPTED", "REJECTED", "UNDER_REVIEW", "EVALUATED"}) {
            Poster input = new Poster();
            input.setTitle("Quantum Error Correction");
            input.setAbstractText("A study on fault-tolerant qubits.");
            input.setAuthorName("Alice Johnson");
            input.setDepartment("Physics");
            input.setStatus(attemptedStatus);

            when(posterRepository.save(any(Poster.class))).thenAnswer(inv -> inv.getArgument(0));

            Poster saved = posterService.createPoster(input);
            assertEquals("SUBMITTED", saved.getStatus(),
                    "Expected SUBMITTED even when client sent " + attemptedStatus);
        }
    }
}

package com.researchportal.backend;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

@Service
public class PosterService {

    private final PosterRepository posterRepository;

    private static final Set<String> ALLOWED_STATUSES =
            Set.of("SUBMITTED", "UNDER_REVIEW", "EVALUATED");

    public PosterService(PosterRepository posterRepository) {
        this.posterRepository = posterRepository;
    }

    private void validateStatus(String status) {
        if (status == null || !ALLOWED_STATUSES.contains(status)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid status. Allowed values: SUBMITTED, UNDER_REVIEW, EVALUATED"
            );
        }
    }

    public Poster createPoster(Poster poster) {
        poster.setStatus("SUBMITTED");
        return posterRepository.save(poster);
    }

    public List<Poster> getAllPosters() {
        return posterRepository.findAll();
    }

    public Poster getPosterById(Long id) {
        return posterRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Poster not found with id: " + id
                ));
    }

    public Poster updatePosterStatus(Long id, String status) {
        validateStatus(status);

        Poster poster = getPosterById(id);
        poster.setStatus(status);

        return posterRepository.save(poster);
    }

    public void deletePoster(Long id) {
        Poster poster = getPosterById(id);
        posterRepository.delete(poster);
    }
}
package com.researchportal.backend;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/posters")
public class PosterController {

    private final PosterService posterService;

    public PosterController(PosterService posterService) {
        this.posterService = posterService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN')")
    public Poster createPoster(@Valid @RequestBody Poster poster) {
        return posterService.createPoster(poster);
    }

    @GetMapping
    public List<Poster> getAllPosters() {
        return posterService.getAllPosters();
    }

    @GetMapping("/{id}")
    public Poster getPosterById(@PathVariable Long id) {
        return posterService.getPosterById(id);
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public Poster updatePosterStatus(
            @PathVariable Long id,
            @RequestBody StatusUpdateRequest request) {

        return posterService.updatePosterStatus(id, request.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void deletePoster(@PathVariable Long id) {
        posterService.deletePoster(id);
    }
}
package com.tuan.graduation_invitation.domain;

import com.tuan.graduation_invitation.domain.Enums.*;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface InvitationRepository extends JpaRepository<Invitation, Long> {
    Optional<Invitation> findBySlug(String slug);
    boolean existsBySlug(String slug);
}

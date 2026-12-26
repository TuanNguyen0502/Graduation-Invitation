package com.tuan.graduation_invitation.domain;

import com.tuan.graduation_invitation.domain.Enums.*;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface WishRepository extends JpaRepository<Wish, Long> {
    @Query("select w from Wish w where w.status = com.tuan.graduation_invitation.domain.Enums.WishStatus.APPROVED "
            + "and (:group is null or w.guestGroup = :group) order by w.pinned desc, w.createdAt desc")
    Page<Wish> wall(GuestGroup group, Pageable pageable);

    Page<Wish> findByStatusOrderByCreatedAtDesc(WishStatus status, Pageable pageable);
    long countByStatus(WishStatus status);
}

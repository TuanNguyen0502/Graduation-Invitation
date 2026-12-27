-- Idempotent: safe to run against a fresh database or one created earlier by the old Spring Boot API.
CREATE TABLE IF NOT EXISTS invitations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(120) NOT NULL,
  guest_name VARCHAR(150) NOT NULL,
  salutation VARCHAR(60) NULL,
  custom_greeting VARCHAR(500) NULL,
  guest_group VARCHAR(20) NOT NULL DEFAULT 'FRIENDS',
  opened_count INT NOT NULL DEFAULT 0,
  first_opened_at DATETIME(6) NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  UNIQUE KEY uk_invitations_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS rsvps (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  invitation_id BIGINT NOT NULL,
  attendance VARCHAR(20) NOT NULL,
  guest_count INT NOT NULL DEFAULT 1,
  note VARCHAR(300) NULL,
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  UNIQUE KEY uk_rsvps_invitation (invitation_id),
  CONSTRAINT fk_rsvps_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS wishes (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  invitation_id BIGINT NULL,
  author_name VARCHAR(150) NOT NULL,
  relationship_label VARCHAR(80) NULL,
  guest_group VARCHAR(20) NOT NULL DEFAULT 'FRIENDS',
  message VARCHAR(1500) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  pinned TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY idx_wishes_wall (status, pinned, created_at),
  CONSTRAINT fk_wishes_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

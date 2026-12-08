-- Indexes for the columns the app filters, sorts and searches by.
-- pg_trgm makes "contains" searches (Activity Log, newsletter) use an index.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- CreateIndex
CREATE INDEX "announcements_status_createdAt_idx" ON "announcements"("status", "createdAt");

-- CreateIndex
CREATE INDEX "audit_logs_actorId_timestamp_idx" ON "audit_logs"("actorId", "timestamp");

-- CreateIndex
CREATE INDEX "audit_logs_target_trgm_idx" ON "audit_logs" USING GIN ("target" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "gallery_album_photos_photoId_idx" ON "gallery_album_photos"("photoId");

-- CreateIndex
CREATE INDEX "gallery_photos_createdAt_idx" ON "gallery_photos"("createdAt");

-- CreateIndex
CREATE INDEX "history_entries_status_year_idx" ON "history_entries"("status", "year");

-- CreateIndex
CREATE INDEX "message_logs_announcementId_idx" ON "message_logs"("announcementId");

-- CreateIndex
CREATE INDEX "message_logs_sentAt_idx" ON "message_logs"("sentAt");

-- CreateIndex
CREATE INDEX "newsletter_email_trgm_idx" ON "newsletter_subscribers" USING GIN ("email" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "newsletter_subscribers_createdAt_idx" ON "newsletter_subscribers"("createdAt");

-- CreateIndex
CREATE INDEX "payments_status_createdAt_idx" ON "payments"("status", "createdAt");

-- CreateIndex
CREATE INDEX "payments_userId_status_idx" ON "payments"("userId", "status");

-- CreateIndex
CREATE INDEX "scheduled_sends_announcementId_idx" ON "scheduled_sends"("announcementId");

-- CreateIndex
CREATE INDEX "users_status_createdAt_idx" ON "users"("status", "createdAt");

-- CreateIndex
CREATE INDEX "users_role_status_membershipEndsAt_idx" ON "users"("role", "status", "membershipEndsAt");


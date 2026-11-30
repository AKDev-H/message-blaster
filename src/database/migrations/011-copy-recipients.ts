export const copyRecipientsMigration = `
    ALTER TABLE messages ADD COLUMN cc TEXT NOT NULL DEFAULT '';
    ALTER TABLE messages ADD COLUMN bcc TEXT NOT NULL DEFAULT '';
    ALTER TABLE web_campaign_drafts ADD COLUMN cc TEXT NOT NULL DEFAULT '';
    ALTER TABLE web_campaign_drafts ADD COLUMN bcc TEXT NOT NULL DEFAULT '';
`;

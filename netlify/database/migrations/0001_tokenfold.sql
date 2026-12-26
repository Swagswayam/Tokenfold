CREATE TABLE reports (id uuid PRIMARY KEY, data text NOT NULL, created bigint NOT NULL);
CREATE TABLE leads (id uuid REFERENCES reports(id), email text NOT NULL, company text, role text, band text, intent text NOT NULL, created bigint NOT NULL);
CREATE TABLE limits (k text PRIMARY KEY, n integer NOT NULL, expires bigint NOT NULL);
CREATE INDEX limits_expiry ON limits(expires);

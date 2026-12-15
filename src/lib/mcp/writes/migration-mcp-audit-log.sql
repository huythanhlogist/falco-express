-- Bảng nhật ký kiểm toán cho các tool GHI của Falco MCP.
-- Lưu trạng thái xác nhận 2 bước (preview -> executed/failed) và khóa nonce dùng 1 lần.
-- Các cột thời gian (created_at_ms, executed_at_ms) lưu epoch mili-giây do Node ghi
-- (không dùng NOW() của MySQL do lệch giờ server DB). KHÔNG lưu dữ liệu PII.

CREATE TABLE IF NOT EXISTS mcp_audit_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nonce VARCHAR(64) NOT NULL UNIQUE,
  tool VARCHAR(64) NOT NULL,
  cooldown_key VARCHAR(190) NULL,
  args_json TEXT NOT NULL,
  phase ENUM('preview','executed','failed') NOT NULL,
  before_json MEDIUMTEXT NULL,
  after_json MEDIUMTEXT NULL,
  result VARCHAR(500) NULL,
  ip VARCHAR(64) NULL,
  created_at_ms BIGINT NOT NULL,
  executed_at_ms BIGINT NULL,
  INDEX idx_mcp_audit_tool_phase_exec (tool, phase, executed_at_ms),
  INDEX idx_mcp_audit_phase_exec (phase, executed_at_ms),
  INDEX idx_mcp_audit_tool_cooldown (tool, cooldown_key, phase, executed_at_ms)
);

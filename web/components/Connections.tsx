import React, { useCallback, useState } from 'react';
import { errorMessage } from '../api';
import { prettyInstant } from '../model';
import type { Api, OAuthClientsResponse, OAuthGrant } from '../types';
import { EmptyState, ErrorNotice, Icon, Loading, Modal, useRemote } from './ui';

const RECOMMENDED_PROMPT = `你是我的 Boji 饮食与健康记录助手。每次记餐前先调 boji_get_context 获取日期和时区，再对每种食物调 boji_search_food_library 搜索个人食物库。
- 核对品牌/餐厅、规格做法与参考份量，确认匹配再复用基线，按本次端上的整份份量换算 nutrients，并写入 food_library_ref {id, version}；consumed_fraction 交由服务端乘一次，不要提前乘。
- 未命中时可检索官方营养表/配料标签，保存可靠基线（附 source_urls 和 verified_at）；无法确认的营养值填 null，不用 0 代替；照片估算不能冒充官方值。
- 多角度照片或吃完补充剩余（如“米饭吃了一半”）时，先读原餐 version 再调 boji_update_meal 修订，不重复新建。
- 仅在收到 persisted:true 后回复已保存，并简要给出热量、蛋白质、主要假设与缺测项。`;

const VERIFY_PROMPT = '请调用 boji_get_context 告诉我账本当前的本地日期与时区，再只读查询今天已记录的餐食。';

const scopeLabels: Record<string, string> = {
  'health.read': '读取账本',
  'health.write': '新增与修订',
};

export default function Connections({ api, timezone, enabled, revision }: { api: Api; timezone: string; enabled: boolean; revision: number }) {
  const load = useCallback((signal: AbortSignal) => { void revision; return api<OAuthClientsResponse>('/oauth/clients', { signal }); }, [api, revision]);
  const remote = useRemote(load, enabled);
  const [copyStatus, setCopyStatus] = useState('');
  const [revokeTarget, setRevokeTarget] = useState<OAuthGrant | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mcpUrl = remote.data?.mcp_url || `${window.location.origin}/mcp`;

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus(`${label}已复制到剪贴板`);
    } catch {
      setCopyStatus(`无法自动复制${label}，请手动选中复制。`);
    }
  }

  async function confirmRevoke() {
    if (!revokeTarget || busy) return;
    setBusy(true);
    setError(null);
    try {
      await api(`/oauth/grants/${encodeURIComponent(revokeTarget.grant_id)}/revoke`, { method: 'POST' });
      setRevokeTarget(null);
      setCopyStatus(`已撤销「${revokeTarget.client_name}」的授权连接`);
      remote.retry();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  return <section className="connections-page" aria-label="AI 连接与授权管理">
    <div className="connect-grid">
      <article className="connect-card">
        <div className="section-heading compact">
          <div>
            <h2>MCP 接入地址</h2>
            <p>支持 ChatGPT、Gemini、Claude、Cursor、OpenClaw 等标准 OAuth 2.1 客户端。</p>
          </div>
          <span className="pill">OAuth 2.1 + PKCE</span>
        </div>
        <div className="ingest-url">
          <div>
            <span className="field-label">远程 MCP Endpoint</span>
            <code>{mcpUrl}</code>
          </div>
          <button type="button" className="icon-button" aria-label="复制 MCP 地址" onClick={() => copy(mcpUrl, 'MCP 地址')}>
            <Icon name="copy" size={17} />
          </button>
        </div>
        <p className="field-hint">在 AI 客户端中添加自定义 MCP 服务时填入此地址并选择 OAuth；授权一次后将通过稳定刷新令牌长期保持连接，直到你在此撤销或修改访问密码。</p>
        <div className="verify-box">
          <span className="field-label">连接后的首条验证指令</span>
          <p>{VERIFY_PROMPT}</p>
          <button type="button" className="text-button" onClick={() => copy(VERIFY_PROMPT, '验证指令')}>
            <Icon name="copy" size={15} />复制验证指令
          </button>
        </div>
      </article>

      <article className="connect-card">
        <div className="section-heading compact">
          <div>
            <h2>黄金系统提示词</h2>
            <p>粘贴到 ChatGPT Project、Claude Project 或 Gemini Gem，获得最稳的记餐与查库体验。</p>
          </div>
          <button type="button" className="button secondary" onClick={() => copy(RECOMMENDED_PROMPT, '系统提示词')}>
            <Icon name="copy" size={16} />复制提示词
          </button>
        </div>
        <pre className="prompt-box">{RECOMMENDED_PROMPT}</pre>
      </article>
    </div>

    {copyStatus && <p className="success-note" role="status">{copyStatus}</p>}
    {error && !revokeTarget && <ErrorNotice message={error} />}

    <section className="grants-section">
      <div className="section-heading">
        <div>
          <h2>已授权的 AI 连接</h2>
          <p>每个客户端独立授权。换设备或不再使用时，可随时单独撤销，不影响其他连接。</p>
        </div>
        <button type="button" className="button secondary" onClick={remote.retry}>
          <Icon name="refresh" size={16} />刷新列表
        </button>
      </div>

      {remote.loading && <Loading text="正在读取已授权的 AI 连接…" />}
      {remote.error && <ErrorNotice message={remote.error} onRetry={remote.retry} />}
      {remote.data && remote.data.grants.length === 0 && (
        <EmptyState title="还没有连接 AI 助手" icon="link">
          复制上方 MCP 地址到 ChatGPT、Gemini、Claude 或 Cursor 中完成 OAuth 授权，就能直接发午餐照片记账了。
        </EmptyState>
      )}

      <div className="grant-list">
        {remote.data?.grants.map((grant) => (
          <article className="grant-card" key={grant.grant_id}>
            <div className="grant-heading">
              <span className="grant-symbol"><Icon name="link" size={20} /></span>
              <div>
                <h3>{grant.client_name}</h3>
                <p>{grant.auth_method === 'client_secret_post' ? '机密客户端（密钥认证）' : '公共客户端（PKCE）'}</p>
              </div>
              <span className="pill">{grant.permanent ? '永久有效' : '短期授权'}</span>
            </div>
            <div className="metric-tags">
              {grant.capabilities.map((cap) => <span key={cap}>{scopeLabels[cap] || cap}</span>)}
              {grant.has_refresh_token && <span>自动续期</span>}
            </div>
            <dl className="grant-meta">
              <div><dt>绑定端点</dt><dd><code>{grant.resource}</code></dd></div>
              <div><dt>注册时间</dt><dd>{prettyInstant(grant.client_created_at, timezone)}</dd></div>
            </dl>
            <footer className="source-controls">
              <span className="muted small">当前活跃访问令牌 {grant.active_access_tokens} 个</span>
              <button type="button" className="text-button danger-text" onClick={() => { setError(null); setRevokeTarget(grant); }}>撤销此连接</button>
            </footer>
          </article>
        ))}
      </div>
    </section>

    {revokeTarget && (
      <Modal title={`撤销「${revokeTarget.client_name}」的访问权限？`} onClose={() => { if (!busy) setRevokeTarget(null); }} busy={busy}>
        <div className="modal-body">
          {error && <ErrorNotice message={error} />}
          <p>撤销后，该客户端的访问令牌和刷新令牌会立即失效，无法继续读写你的 Boji 账本。你随时可以从客户端重新发起授权。</p>
        </div>
        <footer className="modal-footer">
          <button type="button" className="button secondary" disabled={busy} onClick={() => setRevokeTarget(null)}>取消</button>
          <button type="button" className="button danger" disabled={busy} onClick={confirmRevoke}>{busy ? '正在撤销…' : '确认撤销'}</button>
        </footer>
      </Modal>
    )}
  </section>;
}

document.addEventListener('DOMContentLoaded', () => {
  const welcomeScreen = document.getElementById('welcomeScreen');
  const messagesList = document.getElementById('messagesList');
  const chatContainer = document.getElementById('chatContainer');
  const messageInput = document.getElementById('messageInput');
  const sendBtn = document.getElementById('sendBtn');
  const typingIndicator = document.getElementById('typingIndicator');
  const newChatBtn = document.getElementById('newChatBtn');
  const clearChatBtn = document.getElementById('clearChatBtn');
  const startChattingBtn = document.getElementById('startChattingBtn');
  const examplePromptsGrid = document.getElementById('examplePromptsGrid');
  const activeChatTitle = document.getElementById('activeChatTitle');
  const statusDot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');
  const endpointInfo = document.getElementById('endpointInfo');
  const navConnectionText = document.getElementById('navConnectionText');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileSidebarClose = document.getElementById('mobileSidebarClose');
  const sidebar = document.getElementById('sidebar');

  let isGenerating = false;
  let messageCount = 0;

  checkServerHealth();
  setupTextareaAutoResize();
  setInterval(checkServerHealth, 15000);

  async function checkServerHealth() {
    try {
      const response = await fetch('/api/health');
      if (response.ok) {
        const data = await response.json();
        statusDot.className = 'status-dot online';
        statusText.textContent = 'Backend Active';
        if (data.base_url) {
          endpointInfo.textContent = data.base_url;
        }
        if (data.model) {
          navConnectionText.textContent = `Model: ${data.model}`;
        }
      } else {
        setOfflineStatus();
      }
    } catch (err) {
      setOfflineStatus();
    }
  }

  function setOfflineStatus() {
    statusDot.className = 'status-dot offline';
    statusText.textContent = 'Connecting...';
    navConnectionText.textContent = 'FastAPI Offline';
  }

  sendBtn.addEventListener('click', handleSendMessage);

  messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  });

  if (startChattingBtn) {
    startChattingBtn.addEventListener('click', () => {
      messageInput.focus();
    });
  }

  if (examplePromptsGrid) {
    examplePromptsGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.prompt-card');
      if (card && !isGenerating) {
        const prompt = card.getAttribute('data-prompt');
        if (prompt) {
          messageInput.value = prompt;
          handleSendMessage();
        }
      }
    });
  }

  newChatBtn.addEventListener('click', resetChat);

  clearChatBtn.addEventListener('click', async () => {
    if (confirm('Clear current conversation history?')) {
      try {
        await fetch('/api/clear', { method: 'POST' });
      } catch (e) {
        console.warn('Backend clear failed or offline');
      }
      resetChat();
    }
  });

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      sidebar.classList.add('open');
    });
  }

  if (mobileSidebarClose) {
    mobileSidebarClose.addEventListener('click', () => {
      sidebar.classList.remove('open');
    });
  }

  async function handleSendMessage() {
    const text = messageInput.value.trim();
    if (!text || isGenerating) return;

    if (welcomeScreen.style.display !== 'none') {
      welcomeScreen.style.display = 'none';
      messagesList.style.display = 'flex';
    }

    appendMessage('user', text);
    messageInput.value = '';
    adjustTextareaHeight();
    
    if (messageCount === 1) {
      activeChatTitle.textContent = text.length > 22 ? text.substring(0, 22) + '...' : text;
    }

    setGeneratingState(true);
    scrollToBottom();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: text }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }

      const data = await response.json();
      const aiReply = data.response || 'No response received from the local model.';
      appendMessage('ai', aiReply);
    } catch (error) {
      console.error('Chat error:', error);
      appendMessage(
        'ai',
        '⚠️ **Unable to connect to the local AI model.**\n\n' +
        'Please make sure:\n' +
        '1. LM Studio is open and running on your computer.\n' +
        '2. The local server is started (default: `http://127.0.0.1:1234/v1`).\n' +
        '3. A local model (such as Gemma 3, Qwen 2.5, or Llama) is loaded.\n' +
        '4. The FastAPI backend is running via `uvicorn backend.main:app --reload`.'
      );
    } finally {
      setGeneratingState(false);
      scrollToBottom();
      messageInput.focus();
    }
  }

  function appendMessage(sender, rawText) {
    messageCount++;
    const row = document.createElement('div');
    row.className = `message-row ${sender}-row`;

    if (sender === 'user') {
      row.innerHTML = `
        <div class="message-bubble-wrapper">
          <div class="message-bubble">${escapeHtml(rawText)}</div>
        </div>
        <div class="avatar user-avatar">U</div>
      `;
    } else {
      const renderedHtml = renderMarkdown(rawText);
      const messageId = `msg-${Date.now()}`;

      row.innerHTML = `
        <div class="avatar ai-avatar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2a8 8 0 0 0-8 8c0 3.37 2.1 6.25 5.09 7.41L9 22l4-2 4 2-.09-4.59A8.001 8.001 0 0 0 12 2z"/>
          </svg>
        </div>
        <div class="message-bubble-wrapper">
          <div class="message-bubble" id="${messageId}">${renderedHtml}</div>
          <div class="message-actions">
            <button class="action-chip-btn copy-msg-btn" data-target="${messageId}">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
              <span>Copy</span>
            </button>
          </div>
        </div>
      `;

      setTimeout(() => {
        const copyBtn = row.querySelector('.copy-msg-btn');
        if (copyBtn) {
          copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(rawText).then(() => {
              copyBtn.querySelector('span').textContent = 'Copied!';
              setTimeout(() => {
                copyBtn.querySelector('span').textContent = 'Copy';
              }, 2000);
            });
          });
        }

        row.querySelectorAll('.copy-code-btn').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            const codeBlock = e.target.closest('.code-block-container').querySelector('code');
            if (codeBlock) {
              navigator.clipboard.writeText(codeBlock.innerText).then(() => {
                btn.textContent = 'Copied!';
                setTimeout(() => {
                  btn.textContent = 'Copy code';
                }, 2000);
              });
            }
          });
        });
      }, 0);
    }

    messagesList.appendChild(row);
  }

  function setGeneratingState(generating) {
    isGenerating = generating;
    sendBtn.disabled = generating;
    typingIndicator.style.display = generating ? 'flex' : 'none';
  }

  function resetChat() {
    messagesList.innerHTML = '';
    messagesList.style.display = 'none';
    welcomeScreen.style.display = 'flex';
    messageCount = 0;
    activeChatTitle.textContent = 'Current Conversation';
    messageInput.value = '';
    adjustTextareaHeight();
    messageInput.focus();
    if (sidebar.classList.contains('open')) {
      sidebar.classList.remove('open');
    }
  }

  function scrollToBottom() {
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  function setupTextareaAutoResize() {
    messageInput.addEventListener('input', adjustTextareaHeight);
  }

  function adjustTextareaHeight() {
    messageInput.style.height = 'auto';
    const newHeight = Math.min(messageInput.scrollHeight, 160);
    messageInput.style.height = `${newHeight}px`;
  }

  function renderMarkdown(text) {
    if (!text) return '';

    let html = escapeHtml(text);

    html = html.replace(/```([a-zA-Z0-9_\-#+]*)\n([\s\S]*?)```/g, (match, lang, code) => {
      const languageLabel = lang ? lang.trim() : 'code';
      return `
        <div class="code-block-container">
          <div class="code-header">
            <span>${languageLabel}</span>
            <button class="copy-code-btn">Copy code</button>
          </div>
          <pre class="code-content"><code>${code}</code></pre>
        </div>
      `;
    });

    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    html = html.replace(/^\s*[-*]\s+(.*$)/gim, '<li>$1</li>');
    html = html.replace(/(<li>[\s\S]*?<\/li>)/gim, '<ul>$1</ul>');
    html = html.replace(/<\/ul>\s*<ul>/g, '');

    html = html.split('\n\n').map(p => {
      if (p.startsWith('<div class="code-block') || p.startsWith('<h1>') || p.startsWith('<h2>') || p.startsWith('<h3>') || p.startsWith('<ul>')) {
        return p;
      }
      return `<p>${p.replace(/\n/g, '<br>')}</p>`;
    }).join('');

    return html;
  }

  function escapeHtml(string) {
    const entityMap = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return String(string).replace(/[&<>"']/g, (s) => entityMap[s]);
  }
});

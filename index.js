import http from "http";

const HTML = `<!DOCTYPE html>
<html lang="hi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mobile Recharge Demo</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .card {
      background: white;
      border-radius: 20px;
      padding: 32px;
      width: 100%;
      max-width: 400px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
    }
    h1 {
      text-align: center;
      color: #333;
      margin-bottom: 8px;
      font-size: 24px;
    }
    .subtitle {
      text-align: center;
      color: #888;
      margin-bottom: 24px;
      font-size: 14px;
    }
    label {
      display: block;
      margin-bottom: 6px;
      color: #555;
      font-weight: 500;
      font-size: 14px;
    }
    input, select {
      width: 100%;
      padding: 14px;
      border: 2px solid #e0e0e0;
      border-radius: 12px;
      font-size: 16px;
      margin-bottom: 16px;
      transition: border 0.2s;
    }
    input:focus, select:focus {
      outline: none;
      border-color: #667eea;
    }
    button {
      width: 100%;
      padding: 16px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 12px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.1s, opacity 0.2s;
    }
    button:active { transform: scale(0.98); }
    button:disabled { opacity: 0.6; cursor: not-allowed; }
    #result {
      margin-top: 20px;
      padding: 16px;
      border-radius: 12px;
      display: none;
      font-size: 14px;
      line-height: 1.5;
    }
    .success { background: #e8f5e9; color: #2e7d32; border: 1px solid #a5d6a7; }
    .error { background: #ffebee; color: #c62828; border: 1px solid #ef9a9a; }
  </style>
</head>
<body>
  <div class="card">
    <h1>📱 Mobile Recharge</h1>
    <p class="subtitle">Demo API • Instant Response</p>

    <form id="rechargeForm">
      <label>Mobile Number</label>
      <input type="tel" id="mobile" placeholder="9876543210" maxlength="10" required pattern="[6-9][0-9]{9}">

      <label>Operator</label>
      <select id="operator" required>
        <option value="">Select Operator</option>
        <option value="Airtel">Airtel</option>
        <option value="Jio">Jio</option>
        <option value="Vi">Vi</option>
        <option value="BSNL">BSNL</option>
      </select>

      <label>Amount (₹)</label>
      <input type="number" id="amount" placeholder="199" min="10" max="10000" required>

      <button type="submit" id="btn">Recharge Now</button>
    </form>

    <div id="result"></div>
  </div>

  <script>
    const form = document.getElementById('rechargeForm');
    const result = document.getElementById('result');
    const btn = document.getElementById('btn');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      btn.disabled = true;
      btn.textContent = 'Processing...';
      result.style.display = 'none';

      const data = {
        mobile: document.getElementById('mobile').value,
        operator: document.getElementById('operator').value,
        amount: Number(document.getElementById('amount').value)
      };

      try {
        const res = await fetch('/recharge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        const json = await res.json();

        result.style.display = 'block';
        if (json.success) {
          result.className = 'success';
          result.innerHTML = \`
            <strong>✅ Recharge Successful!</strong><br>
            Transaction ID: <b>\${json.transactionId}</b><br>
            Mobile: \${json.mobile}<br>
            Operator: \${json.operator}<br>
            Amount: ₹\${json.amount}<br>
            Status: \${json.status}
          \`;
        } else {
          result.className = 'error';
          result.innerHTML = \`<strong>❌ Error:</strong> \${json.error}\`;
        }
      } catch (err) {
        result.style.display = 'block';
        result.className = 'error';
        result.innerHTML = '<strong>❌ Network Error</strong><br>Server se connect nahi ho paya.';
      }

      btn.disabled = false;
      btn.textContent = 'Recharge Now';
    });
  </script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(HTML);
  }

  if (req.method === 'POST' && req.url === '/recharge') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const data = JSON.parse(body || '{}');
        const { mobile, operator, amount } = data;

        if (!mobile || !/^[6-9]\\d{9}$/.test(mobile)) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Invalid mobile number' }));
        }
        if (!operator || !amount) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Recharge details missing' }));
        }

        const transactionId = 'TXN' + Date.now();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: true,
          transactionId,
          mobile,
          operator,
          amount,
          status: 'PENDING'
        }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(\`Recharge + UI server running on port \${PORT}\`);
});


let accounts  = [];   
let AccCount  = 0;    
let NextAccNo = 1001; 
let currentIdx = -1;  

function saveToLocal() {
  const data = {
    AccCount,
    NextAccNo,
    accounts
  };
  localStorage.setItem('bms_data.txt', JSON.stringify(data));
}

function loadFromLocal() {
  const data = JSON.parse(localStorage.getItem('bms_data.txt'));
  if (data) {
    AccCount  = data.AccCount  || 0;
    NextAccNo = data.NextAccNo || 1001;
    accounts  = data.accounts  || [];
  }
}



function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  clearMsgs();
}

function clearMsgs() {
  document.querySelectorAll('.msg').forEach(m => {
    m.className = 'msg';
    m.textContent = '';
  });
}

function msg(id, text, type) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.className   = 'msg ' + type;
}

function saveToFile() {
  const data = {
    AccCount,
    NextAccNo,
    accounts
  };
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'bms_data.json';
  a.click();
  URL.revokeObjectURL(url);
  msg('admin-msg', '✅ Data saved as bms_data.json on your drive!', 'success');
}


function triggerLoad() {
  document.getElementById('file-input').click();
}

function loadFromFile(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const data = JSON.parse(e.target.result);
      AccCount  = data.AccCount  || 0;
      NextAccNo = data.NextAccNo || 1001;
      accounts  = data.accounts  || [];
      msg('admin-msg', '✅ Data loaded successfully from file!', 'success');
    } catch (err) {
      msg('admin-msg', '❌ Failed to load file. Make sure it is a valid bms_data.json.', 'error');
    }
  };
  reader.readAsText(file);
 
  event.target.value = '';
}


function findByNo(accNo) {
  for (let i = 0; i < accounts.length; i++) {
    if (accounts[i].account_no === accNo) return i;
  }
  return -1;
}

function doAdminLogin() {
  const user = document.getElementById('ad-user').value.trim();
  const pass = document.getElementById('ad-pass').value.trim();
  if (user === 'admin' && pass === '1234') {
    show('s-admin-menu');
  } else {
    msg('ad-msg', '❌ Invalid admin credentials!', 'error');
  }
}


function doUserLogin() {
  const accNo = parseInt(document.getElementById('ul-accno').value);
  const pass  = document.getElementById('ul-pass').value;
  const idx   = findByNo(accNo);
  if (idx === -1) {
    msg('ul-msg', '❌ Account not found!', 'error');
    return;
  }
  if (accounts[idx].password !== pass) {
    msg('ul-msg', '❌ Incorrect password!', 'error');
    return;
  }
  currentIdx = idx;
  refreshUserMenu();
  show('s-user-menu');
}

function refreshUserMenu() {
  const a = accounts[currentIdx];
  document.getElementById('um-name').textContent    = 'Welcome, ' + a.name;
  document.getElementById('um-accno').textContent   = 'Account #' + a.account_no;
  document.getElementById('um-balance').textContent = a.balance.toFixed(2) + ' BDT';
}

function goUserMenu() {
  refreshUserMenu();
  show('s-user-menu');
}


function doCreateAccount() {
  const name = document.getElementById('ca-name').value.trim();
  const pass = document.getElementById('ca-pass').value;
  const bal  = parseFloat(document.getElementById('ca-bal').value) || 0;

  if (!name) { msg('ca-msg', '❌ Please enter a name.', 'error'); return; }
  if (!pass) { msg('ca-msg', '❌ Please set a password.', 'error'); return; }
  if (bal < 0) { msg('ca-msg', '❌ Balance cannot be negative.', 'error'); return; }

  const acc = {
    account_no:    NextAccNo++,
    name:          name,
    password:      pass,
    balance:       bal,
    transactions:  [],
    transac_count: 0
  };

  if (bal > 0) {
    acc.transactions.push({
      type:    'Deposit',
      amount:  bal,
      balance: bal,
      time:    new Date().toISOString()
    });
    acc.transac_count++;
  }

  accounts.push(acc);
  AccCount++;
  saveToLocal();

  msg('ca-msg',
    `✅ Account created! Account No: ${acc.account_no} — Don't forget to save your data!`,
    'success');

  // Clear form
  document.getElementById('ca-name').value = '';
  document.getElementById('ca-pass').value = '';
  document.getElementById('ca-bal').value  = '0';
}


function showAllAccounts() {
  const el = document.getElementById('all-accs-list');
  if (accounts.length === 0) {
    el.innerHTML = '<div class="empty-state">No accounts registered yet.</div>';
  } else {
    el.innerHTML = accounts.map(a => `
      <div class="acc-row">
        <div>
          <div class="acc-name">${a.name}</div>
          <div class="acc-no">#${a.account_no}</div>
        </div>
        <div>
          <div class="acc-balance">${a.balance.toFixed(2)} BDT</div>
          <span class="badge">${a.transac_count} tx</span>
        </div>
      </div>
    `).join('');
  }
  show('s-all-accs');
}


function findForDelete() {
  const accNo = parseInt(document.getElementById('del-accno').value);
  const idx   = findByNo(accNo);
  if (idx === -1) {
    msg('del-msg', '❌ Account not found!', 'error');
    document.getElementById('del-preview').style.display = 'none';
    return;
  }
  const a = accounts[idx];
  document.getElementById('del-info').innerHTML = `
    <div class="info-row"><span class="info-label">Account No</span><span class="info-value">#${a.account_no}</span></div>
    <div class="info-row"><span class="info-label">Name</span><span class="info-value">${a.name}</span></div>
    <div class="info-row"><span class="info-label">Balance</span><span class="info-value">${a.balance.toFixed(2)} BDT</span></div>
  `;
  document.getElementById('del-preview').style.display = 'block';
  clearMsgs();
}

function confirmDelete() {
  const accNo = parseInt(document.getElementById('del-accno').value);
  const idx   = findByNo(accNo);
  if (idx === -1) return;

  // mirrors C: shift array left
  accounts.splice(idx, 1);
  AccCount--;
  saveToLocal();

  document.getElementById('del-preview').style.display = 'none';
  document.getElementById('del-accno').value = '';
  msg('del-msg', '✅ Account deleted successfully! Remember to save your data.', 'success');
}


function openDeposit() {
  document.getElementById('dep-bal').textContent =
    accounts[currentIdx].balance.toFixed(2) + ' BDT';
  document.getElementById('dep-amt').value = '';
  show('s-deposit');
}

function doDeposit() {
  const amount = parseFloat(document.getElementById('dep-amt').value);
  if (!amount || amount <= 0) {
    msg('dep-msg', '❌ Enter a valid amount.', 'error');
    return;
  }

  accounts[currentIdx].balance += amount;
  saveToLocal();

  const t = {
    type:    'Deposit',
    amount:  amount,
    balance: accounts[currentIdx].balance,
    time:    new Date().toISOString()
  };
  accounts[currentIdx].transactions.push(t);
  accounts[currentIdx].transac_count++;

  document.getElementById('dep-bal').textContent =
    accounts[currentIdx].balance.toFixed(2) + ' BDT';
  document.getElementById('dep-amt').value = '';

  msg('dep-msg',
    `✅ Deposited ${amount.toFixed(2)} BDT. New balance: ${accounts[currentIdx].balance.toFixed(2)} BDT`,
    'success');
}


function openWithdraw() {
  document.getElementById('wd-bal').textContent =
    accounts[currentIdx].balance.toFixed(2) + ' BDT';
  document.getElementById('wd-amt').value = '';
  show('s-withdraw');
}

function doWithdraw() {
  const amount = parseFloat(document.getElementById('wd-amt').value);
  if (!amount || amount <= 0) {
    msg('wd-msg', '❌ Enter a valid amount.', 'error');
    return;
  }
  if (amount > accounts[currentIdx].balance) {
    msg('wd-msg', '❌ Insufficient balance!', 'error');
    return;
  }

  accounts[currentIdx].balance -= amount;
  saveToLocal();

  const t = {
    type:    'Withdraw',
    amount:  amount,
    balance: accounts[currentIdx].balance,
    time:    new Date().toISOString()
  };
  accounts[currentIdx].transactions.push(t);
  accounts[currentIdx].transac_count++;

  document.getElementById('wd-bal').textContent =
    accounts[currentIdx].balance.toFixed(2) + ' BDT';
  document.getElementById('wd-amt').value = '';

  msg('wd-msg',
    `✅ Withdrawn ${amount.toFixed(2)} BDT. New balance: ${accounts[currentIdx].balance.toFixed(2)} BDT`,
    'success');
}


function openTransfer() {
  document.getElementById('tr-bal').textContent =
    accounts[currentIdx].balance.toFixed(2) + ' BDT';
  document.getElementById('tr-accno').value = '';
  document.getElementById('tr-amt').value   = '';
  show('s-transfer');
}

function doTransfer() {
  const receiverAccNo = parseInt(document.getElementById('tr-accno').value);
  const amount        = parseFloat(document.getElementById('tr-amt').value);

  if (!receiverAccNo) {
    msg('tr-msg', '❌ Enter receiver account number.', 'error');
    return;
  }
  if (!amount || amount <= 0) {
    msg('tr-msg', '❌ Enter a valid amount.', 'error');
    return;
  }
  if (receiverAccNo === accounts[currentIdx].account_no) {
    msg('tr-msg', '❌ You cannot transfer to your own account!', 'error');
    return;
  }

  const receiverId = findByNo(receiverAccNo);
  if (receiverId === -1) {
    msg('tr-msg', '❌ Receiver account not found!', 'error');
    return;
  }
  if (amount > accounts[currentIdx].balance) {
    msg('tr-msg', '❌ Insufficient balance!', 'error');
    return;
  }

  const now = new Date().toISOString();

  
  accounts[currentIdx].balance -= amount;
  saveToLocal();
  accounts[currentIdx].transactions.push({
    type:    'Sent',
    amount:  amount,
    balance: accounts[currentIdx].balance,
    to:      receiverAccNo,
    time:    now
  });
  accounts[currentIdx].transac_count++;

 
  accounts[receiverId].balance += amount;
  saveToLocal();
  accounts[receiverId].transactions.push({
    type:    'Received',
    amount:  amount,
    balance: accounts[receiverId].balance,
    from:    accounts[currentIdx].account_no,
    time:    now
  });
  accounts[receiverId].transac_count++;

  document.getElementById('tr-bal').textContent =
    accounts[currentIdx].balance.toFixed(2) + ' BDT';
  document.getElementById('tr-accno').value = '';
  document.getElementById('tr-amt').value   = '';

  msg('tr-msg',
    `✅ Transferred ${amount.toFixed(2)} BDT to account #${receiverAccNo}`,
    'success');
}

function showHistory() {
  const txs = accounts[currentIdx].transactions;
  const el  = document.getElementById('history-list');

  if (!txs || txs.length === 0) {
    el.innerHTML = '<div class="empty-state">No transactions yet.</div>';
  } else {
    el.innerHTML = [...txs].reverse().map(t => {
      const isCredit = t.type === 'Deposit' || t.type === 'Received';
      const sign     = isCredit ? '+' : '-';
      const cls      = isCredit ? 'credit' : 'debit';
      let label      = t.type;
      if (t.to)   label += ` → #${t.to}`;
      if (t.from) label += ` ← #${t.from}`;

      const date = new Date(t.time).toLocaleString();

      return `
        <div class="tx-row">
          <div class="tx-top">
            <span class="tx-type ${cls}">${label}</span>
            <span class="tx-amount ${cls}">${sign}${t.amount.toFixed(2)} BDT</span>
          </div>
          <div class="tx-meta">
            Balance after: ${t.balance.toFixed(2)} BDT &nbsp;·&nbsp; ${date}
          </div>
        </div>
      `;
    }).join('');
  }
  show('s-history');
}

loadFromLocal();

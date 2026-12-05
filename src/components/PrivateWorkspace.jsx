import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import {
  LockKeyhole, ShieldCheck, Users, Clock, LogOut, UserPlus,
  RefreshCw, Eye, EyeOff, LayoutDashboard, Activity, Wallet,
  Building2, MessagesSquare, ShieldAlert, BarChart3, ArrowLeft,
  Send, CalendarDays, AlertTriangle, BriefcaseBusiness
} from 'lucide-react';
import './PrivateWorkspace.css';

const OWNER_EMAIL = 'heavenlyaltarministry@gmail.com';
const EMPLOYEE_EMAIL = 'britume56@gmail.com';

const MENU = [
  { id: 'dashboard', label: 'CEO Dashboard', icon: LayoutDashboard },
  { id: 'performance', label: 'App Performance', icon: Activity },
  { id: 'finance', label: 'Finance', icon: Wallet },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'meetings', label: 'Meetings', icon: MessagesSquare },
  { id: 'security', label: 'Security Centre', icon: ShieldAlert },
  { id: 'employees', label: 'Employees', icon: Users }
];

function formatNumber(value) {
  return Number(value || 0).toLocaleString();
}

function formatMoney(value, currency = 'USD') {
  const amount = Number(value || 0);
  return `${currency} ${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function displayDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

function DataList({ data, empty = 'No records available yet.' }) {
  if (!Array.isArray(data) || data.length === 0) {
    return <p className="pw-muted">{empty}</p>;
  }

  return (
    <div className="pw-data-list">
      {data.map((item, index) => (
        <div className="pw-data-row" key={item.id || item.employee_id || index}>
          <pre>{JSON.stringify(item, null, 2)}</pre>
        </div>
      ))}
    </div>
  );
}

function Metric({ label, value, icon: Icon, detail }) {
  return (
    <div className="pw-metric">
      <div className="pw-metric-top">
        <span>{label}</span>
        {Icon && <Icon size={19} />}
      </div>
      <strong>{value ?? '—'}</strong>
      {detail && <small>{detail}</small>}
    </div>
  );
}

export default function PrivateWorkspace() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [sessionId, setSessionId] = useState(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [workspacePasscode, setWorkspacePasscode] = useState('');
  const [employeeName, setEmployeeName] = useState('');
  const [employeePin, setEmployeePin] = useState('');

  const [newPasscode, setNewPasscode] = useState('');
  const [newEmployeeName, setNewEmployeeName] = useState('');
  const [newEmployeePin, setNewEmployeePin] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [replacementPin, setReplacementPin] = useState('');

  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState('');
  const [chatMessage, setChatMessage] = useState('');

  const [analytics, setAnalytics] = useState(null);
  const [activity, setActivity] = useState([]);
  const [errors, setErrors] = useState([]);
  const [reports, setReports] = useState([]);
  const [finance, setFinance] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [incidents, setIncidents] = useState([]);

  const [activeScreen, setActiveScreen] = useState('dashboard');
  const [assignmentEmployee, setAssignmentEmployee] = useState('');
  const [assignmentDepartment, setAssignmentDepartment] = useState('FINANCE');
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [assignmentLevel, setAssignmentLevel] = useState('member');

  const isOwner = user?.email?.toLowerCase() === OWNER_EMAIL;
  const isEmployee = user?.email?.toLowerCase() === EMPLOYEE_EMAIL;

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (error) setMessage(error.message);
      setUser(data?.session?.user || null);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (mounted) {
          setUser(session?.user || null);
          if (!session) setSessionId(null);
        }
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadOwnerData = useCallback(async () => {
    if (!isOwner) return;

    setBusy(true);
    setMessage('');

    const tasks = [
      ['employees', 'britume_list_employees', {}, setEmployees],
      ['attendance', 'britume_owner_attendance', {}, setAttendance],
      ['analytics', 'britume_owner_analytics_overview', {}, setAnalytics],
      ['activity', 'britume_owner_activity_summary', { p_days: 30 }, setActivity],
      ['errors', 'britume_owner_list_errors', { p_limit: 50 }, setErrors],
      ['reports', 'britume_owner_list_user_reports', { p_limit: 50 }, setReports],
      ['finance', 'britume_owner_finance_overview', {}, setFinance],
      ['transactions', 'britume_owner_list_financial_transactions', { p_limit: 50 }, setTransactions],
      ['incidents', 'britume_owner_list_security_incidents', { p_limit: 50 }, setIncidents],
      ['departments', 'britume_owner_list_departments', {}, setDepartments],
      ['assignments', 'britume_owner_department_assignments', {}, setAssignments],
      ['rooms', 'britume_owner_list_meeting_rooms', {}, setRooms]
    ];

    const results = await Promise.all(
      tasks.map(async ([name, fn, args, setter]) => {
        const result = await supabase.rpc(fn, args);
        if (result.error) {
          console.error(`${name} load failed:`, result.error.message);
          return { name, error: result.error.message };
        }
        setter(result.data ?? (name === 'analytics' || name === 'finance' ? {} : []));
        return { name, error: null };
      })
    );

    const failed = results.filter(item => item.error);
    if (failed.length) {
      setMessage(
        'Some sections could not load: ' +
        failed.map(item => `${item.name} (${item.error})`).join('; ')
      );
    }

    setBusy(false);
  }, [isOwner]);

  const loadEmployeeRooms = useCallback(async () => {
    if (!isEmployee || !sessionId) return;

    const { data, error } = await supabase.rpc(
      'britume_list_accessible_meeting_rooms',
      { p_session_id: sessionId }
    );

    if (error) setMessage(error.message);
    else setRooms(data || []);
  }, [isEmployee, sessionId]);

  useEffect(() => {
    if (isOwner) loadOwnerData();
  }, [isOwner, loadOwnerData]);

  useEffect(() => {
    if (isEmployee && sessionId) loadEmployeeRooms();
  }, [isEmployee, sessionId, loadEmployeeRooms]);

  async function signIn(event) {
    event.preventDefault();
    setBusy(true);
    setMessage('');

    const normalizedEmail = email.trim().toLowerCase();

    if (![OWNER_EMAIL, EMPLOYEE_EMAIL].includes(normalizedEmail)) {
      setMessage('This email is not authorized for the Private workspace.');
      setBusy(false);
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password
    });

    if (error) {
      setMessage(error.message);
    } else {
      setUser(data.user);
      setPassword('');
      setMessage('Account authenticated. Continue with workspace access.');
    }

    setBusy(false);
  }

  async function signOut() {
    setBusy(true);
    setMessage('');

    if (sessionId) {
      const { error } = await supabase.rpc('britume_employee_logout', {
        p_session_id: sessionId
      });

      if (error) {
        setMessage('Could not close attendance session: ' + error.message);
        setBusy(false);
        return;
      }
    }

    setSessionId(null);
    const { error } = await supabase.auth.signOut();

    if (error) setMessage(error.message);
    else setMessage('You have signed out of the Private workspace.');

    setUser(null);
    setBusy(false);
  }

  async function enterEmployeeWorkspace(event) {
    event.preventDefault();
    setBusy(true);
    setMessage('');

    const { data, error } = await supabase.rpc('britume_employee_login', {
      p_name: employeeName.trim(),
      p_pin: employeePin,
      p_passcode: workspacePasscode
    });

    if (error) {
      setMessage(error.message);
    } else {
      setSessionId(data);
      setEmployeePin('');
      setWorkspacePasscode('');
      setMessage('Workspace access granted. Attendance has started.');
    }

    setBusy(false);
  }

  async function saveWorkspacePasscode(event) {
    event.preventDefault();
    setBusy(true);

    const { error } = await supabase.rpc('britume_set_workspace_passcode', {
      p_passcode: newPasscode
    });

    if (error) setMessage(error.message);
    else {
      setMessage('Workspace passcode saved.');
      setNewPasscode('');
    }

    setBusy(false);
  }

  async function addEmployee(event) {
    event.preventDefault();
    setBusy(true);

    const { error } = await supabase.rpc('britume_add_employee', {
      p_name: newEmployeeName.trim(),
      p_pin: newEmployeePin
    });

    if (error) setMessage(error.message);
    else {
      setMessage('Employee added successfully.');
      setNewEmployeeName('');
      setNewEmployeePin('');
      await loadOwnerData();
    }

    setBusy(false);
  }

  async function changeEmployeeStatus(employeeId, active) {
    setBusy(true);

    const { error } = await supabase.rpc('britume_update_employee_status', {
      p_employee_id: employeeId,
      p_active: !active
    });

    if (error) setMessage(error.message);
    else {
      setMessage('Employee status updated.');
      await loadOwnerData();
    }

    setBusy(false);
  }

  async function changeEmployeePin(event) {
    event.preventDefault();

    if (!selectedEmployee) {
      setMessage('Select an employee first.');
      return;
    }

    setBusy(true);

    const { error } = await supabase.rpc('britume_change_employee_pin', {
      p_employee_id: selectedEmployee,
      p_new_pin: replacementPin
    });

    if (error) setMessage(error.message);
    else {
      setMessage('Employee PIN changed.');
      setReplacementPin('');
      setSelectedEmployee('');
    }

    setBusy(false);
  }

  async function assignDepartment(event) {
    event.preventDefault();

    if (!assignmentEmployee) {
      setMessage('Select an employee first.');
      return;
    }

    setBusy(true);

    const { error } = await supabase.rpc(
      'britume_assign_employee_department',
      {
        p_employee_id: assignmentEmployee,
        p_department_code: assignmentDepartment,
        p_job_title: assignmentTitle.trim() || 'Team Member',
        p_access_level: assignmentLevel
      }
    );

    if (error) setMessage(error.message);
    else {
      setMessage('Department assignment saved.');
      setAssignmentTitle('');
      await loadOwnerData();
    }

    setBusy(false);
  }

  async function removeAssignment(assignmentId) {
    if (!window.confirm('Remove this department assignment?')) return;

    setBusy(true);
    const { error } = await supabase.rpc(
      'britume_remove_employee_department',
      { p_assignment_id: assignmentId }
    );

    if (error) setMessage(error.message);
    else {
      setMessage('Department assignment removed.');
      await loadOwnerData();
    }

    setBusy(false);
  }

  async function openRoom(roomId) {
    setSelectedRoom(roomId);
    setMessages([]);
    setBusy(true);

    const { data, error } = await supabase.rpc(
      'britume_read_meeting_messages',
      {
        p_room_id: roomId,
        p_session_id: isEmployee ? sessionId : null,
        p_limit: 100
      }
    );

    if (error) setMessage(error.message);
    else setMessages(data || []);

    setBusy(false);
  }

  async function sendMeetingMessage(event) {
    event.preventDefault();

    if (!selectedRoom || !chatMessage.trim()) return;

    setBusy(true);
    const { error } = await supabase.rpc(
      'britume_send_meeting_message',
      {
        p_room_id: selectedRoom,
        p_message: chatMessage.trim(),
        p_session_id: isEmployee ? sessionId : null
      }
    );

    if (error) setMessage(error.message);
    else {
      setChatMessage('');
      await openRoom(selectedRoom);
    }

    setBusy(false);
  }

  if (loading) {
    return <section className="content-panel pw-panel">Loading Private workspace…</section>;
  }

  if (!user) {
    return (
      <section className="content-panel pw-panel">
        <div className="pw-heading">
          <span className="pw-icon"><LockKeyhole /></span>
          <div>
            <h2>Private workspace</h2>
            <p>Restricted access for BRITUME owners and employees.</p>
          </div>
        </div>

        <form className="pw-form" onSubmit={signIn}>
          <label>Authorized email address</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Enter your authorized email"
            autoComplete="username"
            required
          />

          <label>Account password</label>
          <div className="pw-password">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Your Supabase account password"
              autoComplete="current-password"
              required
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button className="primary-button" disabled={busy}>
            {busy ? 'Signing in…' : 'Authenticate'}
          </button>
        </form>

        <div className="privacy-note">
          <ShieldCheck />
          <div>
            <b>Restricted workspace</b>
            <p>Only the registered owner email and employee email are accepted. Supabase Auth verifies the account password.</p>
          </div>
        </div>

        {message && <p className="pw-message">{message}</p>}
      </section>
    );
  }

  if (!isOwner && !isEmployee) {
    return (
      <section className="content-panel pw-panel">
        <h2>Access denied</h2>
        <p>This account is not authorized to use the Private workspace.</p>
        <button className="primary-button" onClick={signOut} disabled={busy}>Sign out</button>
        {message && <p className="pw-message">{message}</p>}
      </section>
    );
  }

  if (isEmployee && !sessionId) {
    return (
      <section className="content-panel pw-panel">
        <div className="pw-heading">
          <span className="pw-icon"><ShieldCheck /></span>
          <div>
            <h2>Employee verification</h2>
            <p>Enter your registered name, personal PIN and workspace passcode.</p>
          </div>
        </div>

        <form className="pw-form" onSubmit={enterEmployeeWorkspace}>
          <label>Employee name</label>
          <input
            value={employeeName}
            onChange={e => setEmployeeName(e.target.value)}
            placeholder="Your registered full name"
            required
          />

          <label>Individual employee PIN</label>
          <input
            type="password"
            inputMode="numeric"
            maxLength={12}
            value={employeePin}
            onChange={e => setEmployeePin(e.target.value.replace(/\D/g, '').slice(0, 12))}
            placeholder="6–12 digit PIN"
            required
          />

          <label>9-digit workspace passcode</label>
          <input
            type="password"
            inputMode="numeric"
            maxLength={9}
            value={workspacePasscode}
            onChange={e => setWorkspacePasscode(e.target.value.replace(/\D/g, '').slice(0, 9))}
            placeholder="9 digits"
            required
          />

          <button className="primary-button" disabled={busy}>
            {busy ? 'Verifying…' : 'Enter workspace'}
          </button>
        </form>

        <button className="secondary-button" onClick={signOut} disabled={busy}>
          <LogOut size={16} /> Sign out
        </button>

        {message && <p className="pw-message">{message}</p>}
      </section>
    );
  }

  if (isEmployee && sessionId) {
    return (
      <section className="content-panel pw-panel">
        <div className="pw-heading">
          <span className="pw-icon"><BriefcaseBusiness /></span>
          <div>
            <h2>Employee workspace</h2>
            <p>Signed in as {employeeName || 'Employee'}.</p>
          </div>
        </div>

        <div className="pw-active">
          <ShieldCheck size={27} />
          <div>
            <b>Attendance recorded</b>
            <p>Your entry time has been saved. You can access your authorized meeting rooms below.</p>
          </div>
        </div>

        <div className="pw-section">
          <h3><MessagesSquare size={18} /> Your meeting rooms</h3>
          {rooms.length === 0 ? (
            <p className="pw-muted">No meeting rooms are assigned to this account yet.</p>
          ) : rooms.map((room, index) => (
            <button
              className={`pw-room-button ${selectedRoom === room.id ? 'selected' : ''}`}
              key={room.id || index}
              onClick={() => openRoom(room.id)}
            >
              <MessagesSquare size={17} />
              <span>{room.room_name || room.name || room.room_code || 'Meeting room'}</span>
            </button>
          ))}
        </div>

        {selectedRoom && (
          <div className="pw-section">
            <h3>Meeting conversation</h3>
            <div className="pw-chat-history">
              {messages.length === 0 ? (
                <p className="pw-muted">No messages in this room yet.</p>
              ) : messages.map((item, index) => (
                <div className="pw-chat-message" key={item.id || index}>
                  <b>{item.sender_name || item.sender_role || 'Member'}</b>
                  <p>{item.message_text}</p>
                  <small>{displayDate(item.created_at)}</small>
                </div>
              ))}
            </div>
            <form className="pw-chat-form" onSubmit={sendMeetingMessage}>
              <input
                value={chatMessage}
                onChange={e => setChatMessage(e.target.value)}
                placeholder="Write a meeting message…"
                required
              />
              <button className="primary-button" disabled={busy}>
                <Send size={16} />
              </button>
            </form>
          </div>
        )}

        <button className="primary-button pw-exit-button" onClick={signOut} disabled={busy}>
          <LogOut size={17} /> {busy ? 'Closing session…' : 'Exit workspace'}
        </button>

        {message && <p className="pw-message">{message}</p>}
      </section>
    );
  }

  const currentScreen = MENU.find(item => item.id === activeScreen);

  return (
    <section className="content-panel pw-panel pw-control-centre">
      <div className="pw-heading">
        <span className="pw-icon"><ShieldCheck /></span>
        <div>
          <h2>BRITUME CEO Control Centre</h2>
          <p>Company operations, performance and employee management.</p>
        </div>
      </div>

      <div className="pw-owner-actions">
        <button className="secondary-button" onClick={loadOwnerData} disabled={busy}>
          <RefreshCw size={16} /> {busy ? 'Refreshing…' : 'Refresh records'}
        </button>
        <button className="secondary-button" onClick={signOut} disabled={busy}>
          <LogOut size={16} /> Sign out
        </button>
      </div>

      <nav className="pw-menu" aria-label="CEO control centre">
        {MENU.map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={activeScreen === item.id ? 'active' : ''}
              onClick={() => setActiveScreen(item.id)}
            >
              <Icon size={17} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="pw-screen-heading">
        {activeScreen !== 'dashboard' && (
          <button className="pw-back" onClick={() => setActiveScreen('dashboard')}>
            <ArrowLeft size={15} /> Dashboard
          </button>
        )}
        <h3>{currentScreen?.label || 'CEO Dashboard'}</h3>
      </div>

      {activeScreen === 'dashboard' && (
        <>
          <div className="pw-metric-grid">
            <Metric label="Total users" value={formatNumber(analytics?.total_users)} icon={Users} />
            <Metric label="Active users · 30 days" value={formatNumber(analytics?.active_users_30_days)} icon={Activity} />
            <Metric label="Videos watched" value={formatNumber(analytics?.videos_watched)} icon={BarChart3} />
            <Metric label="Videos uploaded" value={formatNumber(analytics?.videos_uploaded)} icon={Activity} />
            <Metric label="Pending reports" value={formatNumber(analytics?.pending_reports)} icon={AlertTriangle} />
            <Metric label="Open errors" value={formatNumber(analytics?.open_errors)} icon={ShieldAlert} />
          </div>

          <div className="pw-section">
            <h3><Building2 size={18} /> Company departments</h3>
            <div className="pw-department-grid">
              {departments.map((department, index) => (
                <div className="pw-department-card" key={department.id || index}>
                  <b>{department.department_name || department.name || department.department_code}</b>
                  <small>{department.description || 'BRITUME department'}</small>
                </div>
              ))}
              {departments.length === 0 && <p className="pw-muted">Department records are not available.</p>}
            </div>
          </div>

          <div className="pw-section">
            <h3><Clock size={18} /> Recent employee attendance</h3>
            {attendance.length === 0 ? (
              <p className="pw-muted">No attendance records yet.</p>
            ) : attendance.slice(0, 8).map((record, index) => (
              <div className="pw-record" key={record.id || index}>
                <div>
                  <b>{record.employee_name}</b>
                  <small>Entered: {displayDate(record.entered_at)}</small>
                </div>
                <small>{record.exited_at ? 'Exited' : 'Active session'}</small>
              </div>
            ))}
          </div>
        </>
      )}

      {activeScreen === 'performance' && (
        <>
          <div className="pw-metric-grid">
            <Metric label="Total users" value={formatNumber(analytics?.total_users)} icon={Users} />
            <Metric label="Active users · 30 days" value={formatNumber(analytics?.active_users_30_days)} icon={Activity} />
            <Metric label="Videos watched" value={formatNumber(analytics?.videos_watched)} icon={BarChart3} />
            <Metric label="Videos uploaded" value={formatNumber(analytics?.videos_uploaded)} icon={Activity} />
            <Metric label="Pending reports" value={formatNumber(analytics?.pending_reports)} icon={AlertTriangle} />
            <Metric label="Open errors" value={formatNumber(analytics?.open_errors)} icon={ShieldAlert} />
            <Metric label="Critical errors" value={formatNumber(analytics?.critical_errors)} icon={ShieldAlert} />
            <Metric label="Storage files" value={formatNumber(analytics?.storage_file_count)} icon={BriefcaseBusiness} />
          </div>

          <div className="pw-section">
            <h3><BarChart3 size={18} /> Activity summary · 30 days</h3>
            <p className="pw-muted">Daily event totals returned by the database. Charts can be added once the returned data structure is confirmed.</p>
            <DataList data={activity} />
          </div>

          <div className="pw-section">
            <h3><AlertTriangle size={18} /> Application errors</h3>
            <DataList data={errors} empty="No application errors have been recorded." />
          </div>

          <div className="pw-section">
            <h3><ShieldAlert size={18} /> User reports</h3>
            <DataList data={reports} empty="No user reports have been recorded." />
          </div>
        </>
      )}

      {activeScreen === 'finance' && (
        <>
          <div className="pw-notice">
            Financial totals show records stored in BRITUME's database. They are not proof of money received from a payment provider.
          </div>
          <div className="pw-metric-grid">
            <Metric label="Income" value={formatMoney(finance?.total_income, finance?.currency || 'USD')} icon={Wallet} />
            <Metric label="Expenses" value={formatMoney(finance?.total_expenses, finance?.currency || 'USD')} icon={Wallet} />
            <Metric label="Withdrawals" value={formatMoney(finance?.total_withdrawals, finance?.currency || 'USD')} icon={Wallet} />
            <Metric label="Refunds" value={formatMoney(finance?.total_refunds, finance?.currency || 'USD')} icon={Wallet} />
            <Metric label="Platform fees" value={formatMoney(finance?.total_fees, finance?.currency || 'USD')} icon={Wallet} />
            <Metric label="Recorded balance" value={formatMoney(finance?.balance, finance?.currency || 'USD')} icon={Wallet} />
          </div>

          <div className="pw-section">
            <h3><Wallet size={18} /> Finance overview response</h3>
            <DataList data={finance ? [finance] : []} empty="No finance overview has been returned." />
          </div>

          <div className="pw-section">
            <h3><CalendarDays size={18} /> Transaction history</h3>
            <DataList data={transactions} empty="No financial transactions have been recorded." />
          </div>
        </>
      )}

      {activeScreen === 'departments' && (
        <>
          <form className="pw-form pw-section" onSubmit={assignDepartment}>
            <h3><UserPlus size={18} /> Assign employee to department</h3>

            <label>Employee</label>
            <select value={assignmentEmployee} onChange={e => setAssignmentEmployee(e.target.value)} required>
              <option value="">Select employee</option>
              {employees.map(employee => (
                <option key={employee.employee_id} value={employee.employee_id}>
                  {employee.employee_name}
                </option>
              ))}
            </select>

            <label>Department</label>
            <select value={assignmentDepartment} onChange={e => setAssignmentDepartment(e.target.value)}>
              <option value="FINANCE">Finance</option>
              <option value="SECURITY">Security</option>
              <option value="SUPPORT">Customer Support</option>
              <option value="TECHNICAL">Technical Operations</option>
              <option value="CONTENT">Content & Reports</option>
            </select>

            <label>Job title</label>
            <input
              value={assignmentTitle}
              onChange={e => setAssignmentTitle(e.target.value)}
              placeholder="Example: Finance Assistant"
            />

            <label>Access level</label>
            <select value={assignmentLevel} onChange={e => setAssignmentLevel(e.target.value)}>
              <option value="member">Member</option>
              <option value="lead">Department Lead</option>
              <option value="viewer">Viewer</option>
            </select>

            <button className="primary-button" disabled={busy}>Save assignment</button>
          </form>

          <div className="pw-section">
            <h3><Building2 size={18} /> Department list</h3>
            <DataList data={departments} />
          </div>

          <div className="pw-section">
            <h3><Users size={18} /> Employee assignments</h3>
            {assignments.length === 0 ? (
              <p className="pw-muted">No department assignments found.</p>
            ) : assignments.map((item, index) => (
              <div className="pw-data-row" key={item.id || index}>
                <pre>{JSON.stringify(item, null, 2)}</pre>
                {item.id && (
                  <button
                    className="secondary-button"
                    onClick={() => removeAssignment(item.id)}
                    disabled={busy}
                  >
                    Remove assignment
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {activeScreen === 'meetings' && (
        <>
          <div className="pw-section">
            <h3><MessagesSquare size={18} /> Company and department meeting rooms</h3>
            {rooms.length === 0 ? (
              <p className="pw-muted">No meeting rooms were returned.</p>
            ) : rooms.map((room, index) => (
              <button
                className={`pw-room-button ${selectedRoom === room.id ? 'selected' : ''}`}
                key={room.id || index}
                onClick={() => openRoom(room.id)}
              >
                <MessagesSquare size={17} />
                <span>{room.room_name || room.name || room.room_code || 'Meeting room'}</span>
              </button>
            ))}
          </div>

          {selectedRoom && (
            <div className="pw-section">
              <h3>Room conversation</h3>
              <div className="pw-chat-history">
                {messages.length === 0 ? (
                  <p className="pw-muted">No messages in this room yet.</p>
                ) : messages.map((item, index) => (
                  <div className="pw-chat-message" key={item.id || index}>
                    <b>{item.sender_name || item.sender_role || 'Member'}</b>
                    <p>{item.message_text}</p>
                    <small>{displayDate(item.created_at)}</small>
                  </div>
                ))}
              </div>
              <form className="pw-chat-form" onSubmit={sendMeetingMessage}>
                <input
                  value={chatMessage}
                  onChange={e => setChatMessage(e.target.value)}
                  placeholder="Write a meeting message…"
                  required
                />
                <button className="primary-button" disabled={busy}>
                  <Send size={16} />
                </button>
              </form>
            </div>
          )}

          <div className="pw-section">
            <p className="pw-muted">Meeting scheduling, attendance, notes and action items are separate database features and are not yet displayed in this screen.</p>
          </div>
        </>
      )}

      {activeScreen === 'security' && (
        <>
          <div className="pw-notice">
            Review incidents before applying restrictions. A restriction is not automatically enforced by every app feature unless that feature checks it.
          </div>
          <div className="pw-section">
            <h3><ShieldAlert size={18} /> Security incidents</h3>
            <DataList data={incidents} empty="No security incidents have been submitted." />
          </div>
        </>
      )}

      {activeScreen === 'employees' && (
        <>
          <form className="pw-form pw-section" onSubmit={saveWorkspacePasscode}>
            <h3><LockKeyhole size={18} /> Workspace passcode</h3>
            <label>Set or replace the 9-digit passcode</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={9}
              value={newPasscode}
              onChange={e => setNewPasscode(e.target.value.replace(/\D/g, '').slice(0, 9))}
              placeholder="Enter 9 digits"
              required
            />
            <button className="primary-button" disabled={busy}>Save passcode</button>
          </form>

          <form className="pw-form pw-section" onSubmit={addEmployee}>
            <h3><UserPlus size={18} /> Add employee</h3>
            <label>Employee full name</label>
            <input
              value={newEmployeeName}
              onChange={e => setNewEmployeeName(e.target.value)}
              placeholder="Employee's registered name"
              required
            />
            <label>Individual PIN (6–12 digits)</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={12}
              value={newEmployeePin}
              onChange={e => setNewEmployeePin(e.target.value.replace(/\D/g, '').slice(0, 12))}
              placeholder="Create employee PIN"
              required
            />
            <button className="primary-button" disabled={busy}>Add employee</button>
          </form>

          <div className="pw-section">
            <h3><Users size={18} /> Employees</h3>
            {employees.length === 0 ? (
              <p className="pw-muted">No employees have been added yet.</p>
            ) : employees.map(employee => (
              <div className="pw-record" key={employee.employee_id}>
                <div>
                  <b>{employee.employee_name}</b>
                  <small>{employee.is_active ? 'Active access' : 'Access disabled'}</small>
                </div>
                <button
                  className="secondary-button"
                  onClick={() => changeEmployeeStatus(employee.employee_id, employee.is_active)}
                  disabled={busy}
                >
                  {employee.is_active ? 'Disable' : 'Activate'}
                </button>
              </div>
            ))}
          </div>

          <form className="pw-form pw-section" onSubmit={changeEmployeePin}>
            <h3><LockKeyhole size={18} /> Change employee PIN</h3>
            <label>Select employee</label>
            <select value={selectedEmployee} onChange={e => setSelectedEmployee(e.target.value)} required>
              <option value="">Choose employee</option>
              {employees.map(employee => (
                <option key={employee.employee_id} value={employee.employee_id}>
                  {employee.employee_name}
                </option>
              ))}
            </select>
            <label>New PIN</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={12}
              value={replacementPin}
              onChange={e => setReplacementPin(e.target.value.replace(/\D/g, '').slice(0, 12))}
              placeholder="6–12 digits"
              required
            />
            <button className="primary-button" disabled={busy}>Update PIN</button>
          </form>

          <div className="pw-section">
            <h3><Clock size={18} /> Attendance history</h3>
            {attendance.length === 0 ? (
              <p className="pw-muted">No attendance records yet.</p>
            ) : attendance.map((record, index) => (
              <div className="pw-attendance" key={record.id || index}>
                <b>{record.employee_name}</b>
                <small>Entry: {displayDate(record.entered_at)}</small>
                <small>Exit: {record.exited_at ? displayDate(record.exited_at) : 'Still active'}</small>
                <small>
                  Duration: {record.duration_seconds == null
                    ? 'In progress'
                    : `${Math.floor(record.duration_seconds / 3600)}h ${Math.floor((record.duration_seconds % 3600) / 60)}m`}
                </small>
              </div>
            ))}
          </div>
        </>
      )}

      {message && <p className="pw-message">{message}</p>}
    </section>
  );
}

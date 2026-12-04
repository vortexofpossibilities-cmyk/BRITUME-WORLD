import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  LockKeyhole, ShieldCheck, Users, Clock, LogOut,
  UserPlus, RefreshCw, Eye, EyeOff
} from 'lucide-react';

const OWNER_EMAIL = 'heavenlyaltarministry@gmail.com';
const EMPLOYEE_EMAIL = 'britume56@gmail.com';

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

  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [replacementPin, setReplacementPin] = useState('');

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
        if (mounted) setUser(session?.user || null);
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (isOwner) loadOwnerData();
  }, [user?.email]);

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
      setMessage('Workspace access granted. Your attendance has started.');
    }

    setBusy(false);
  }

  async function loadOwnerData() {
    setBusy(true);
    setMessage('');

    const [employeeResult, attendanceResult] = await Promise.all([
      supabase.rpc('britume_list_employees'),
      supabase.rpc('britume_owner_attendance')
    ]);

    if (employeeResult.error) {
      setMessage('Employee list: ' + employeeResult.error.message);
    } else {
      setEmployees(employeeResult.data || []);
    }

    if (attendanceResult.error) {
      setMessage('Attendance: ' + attendanceResult.error.message);
    } else {
      setAttendance(attendanceResult.data || []);
    }

    setBusy(false);
  }

  async function saveWorkspacePasscode(event) {
    event.preventDefault();
    setBusy(true);
    setMessage('');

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
    setMessage('');

    const { error } = await supabase.rpc('britume_add_employee', {
      p_name: newEmployeeName.trim(),
      p_pin: newEmployeePin
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage('Employee added successfully.');
      setNewEmployeeName('');
      setNewEmployeePin('');
      await loadOwnerData();
    }

    setBusy(false);
  }

  async function changeEmployeeStatus(employeeId, active) {
    setBusy(true);
    setMessage('');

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
    setMessage('');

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
            <p>Only the registered owner email and employee email are accepted. The account password is checked by Supabase Auth.</p>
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
          <span className="pw-icon"><Clock /></span>
          <div>
            <h2>Workspace active</h2>
            <p>Signed in as {employeeName || 'Employee'}.</p>
          </div>
        </div>

        <div className="pw-active">
          <ShieldCheck size={27} />
          <div>
            <b>Attendance recorded</b>
            <p>Your entry time has been saved. Use Exit workspace when your work is finished.</p>
          </div>
        </div>

        <button className="primary-button" onClick={signOut} disabled={busy}>
          <LogOut size={17} /> {busy ? 'Closing session…' : 'Exit workspace'}
        </button>

        {message && <p className="pw-message">{message}</p>}
      </section>
    );
  }

  return (
    <section className="content-panel pw-panel">
      <div className="pw-heading">
        <span className="pw-icon"><ShieldCheck /></span>
        <div>
          <h2>Owner workspace</h2>
          <p>Manage employees, workspace access and attendance.</p>
        </div>
      </div>

      <div className="pw-owner-actions">
        <button className="secondary-button" onClick={loadOwnerData} disabled={busy}>
          <RefreshCw size={16} /> Refresh records
        </button>
        <button className="secondary-button" onClick={signOut} disabled={busy}>
          <LogOut size={16} /> Sign out
        </button>
      </div>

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
          <p className="muted">No employees have been added yet.</p>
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
          <p className="muted">No attendance records yet.</p>
        ) : attendance.map((record, index) => (
          <div className="pw-attendance" key={record.id || index}>
            <b>{record.employee_name}</b>
            <small>Entry: {record.entered_at ? new Date(record.entered_at).toLocaleString() : '—'}</small>
            <small>Exit: {record.exited_at ? new Date(record.exited_at).toLocaleString() : 'Still active'}</small>
            <small>
              Duration: {record.duration_seconds == null
                ? 'In progress'
                : `${Math.floor(record.duration_seconds / 3600)}h ${Math.floor((record.duration_seconds % 3600) / 60)}m`}
            </small>
          </div>
        ))}
      </div>

      {message && <p className="pw-message">{message}</p>}
    </section>
  );
}

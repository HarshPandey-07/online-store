import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../Context/useAuth';
import { LuEye, LuEyeClosed } from 'react-icons/lu';

const Login = () => {
  const { setUser } = useAuth();

  const [userData, setUserData] = useState({
    email: '',
    password: '',
  });

  const [response, setResponse] = useState('');
  const [disable, setDisable] = useState(false);
  const [eye, setEye] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const value = e.target.value;
    setUserData({ ...userData, [e.target.name]: value });
  };

  const handleLogin = async () => {
    setDisable(true);
    try {
      const req = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
        credentials: 'include',
      });
      const res = await req.json();
      if (req.ok) {
        setResponse('Login successful');
        setUser(res);
        navigate('/');
      } else {
        setResponse('Login failed');
      }
    } catch (error) {
      console.log('Error', error);
    } finally {
      setDisable(false);
    }
  };

  const toggleEye = () => {
    setEye(!eye);
  };

  return (
    <div className="w-full bg-card border border-line rounded-xl shadow-sm p-6 sm:p-8 flex flex-col">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Login</h1>
          <p className="text-sm mt-1 text-muted">Welcome back!</p>
        </div>
        {response && (
          <p
            className={`text-sm font-medium mt-1 ${
              response === 'Login failed' ? 'text-red-600' : 'text-emerald-600'
            }`}
          >
            {response}
          </p>
        )}
      </div>

      <div className="flex flex-col mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-ink mb-1">Email</label>
          <input
            onChange={(e) => {
              handleChange(e);
            }}
            type="text"
            name="email"
            placeholder="Enter email"
            className="w-full bg-page text-ink placeholder:text-muted text-sm rounded-md outline-none border border-line px-3 py-2 transition-colors focus:border-brand"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-1">Password</label>
          <div className="w-full bg-page flex items-center justify-between rounded-md border border-line px-3 py-2 transition-colors focus-within:border-brand">
            <input
              onChange={(e) => {
                handleChange(e);
              }}
              type={eye ? 'text' : 'password'}
              name="password"
              placeholder="Enter password"
              className="w-full bg-transparent text-ink placeholder:text-muted text-sm outline-none"
            />
            <button
              type="button"
              onClick={() => {
                toggleEye();
              }}
              className="text-muted hover:text-ink pl-2 cursor-pointer"
            >
              {eye ? <LuEye /> : <LuEyeClosed />}
            </button>
          </div>
          <p className="text-right text-xs font-medium text-brand mt-1.5 cursor-pointer hover:underline">
            Forgot password?
          </p>
        </div>
      </div>

      <button
        disabled={disable}
        onClick={(e) => {
          handleLogin(e);
        }}
        className="mt-6 w-full bg-brand hover:bg-brand-hover text-inverse text-sm font-medium py-2.5 px-4 rounded-md cursor-pointer transition-colors disabled:opacity-50 disabled:pointer-events-none"
      >
        {disable ? 'Logging in...' : 'Login'}
      </button>

      <p className="mt-5 text-sm text-muted text-center">
        Don&apos;t have an account?{' '}
        <NavLink to={'/sign-up'} className="text-brand font-medium hover:underline">
          Sign up
        </NavLink>
      </p>
    </div>
  );
};

export default Login;

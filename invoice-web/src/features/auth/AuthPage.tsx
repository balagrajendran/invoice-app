import React from 'react';
import { auth } from '../../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { Container, Paper, Typography, Stack, TextField, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Alert } from '@mui/material';

export default function AuthPage() {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [mode, setMode] = React.useState<'login'|'register'>('login');
  const [err, setErr] = React.useState<string | null>(null);
  const navigate = useNavigate();
async function submit() {
  setErr(null);
  try {
    if (mode === 'login') await signInWithEmailAndPassword(auth, email, password);
    else await createUserWithEmailAndPassword(auth, email, password);
    navigate('/');
  } catch (e: any) {
    console.error(e);
    const map: Record<string, string> = {
      'auth/configuration-not-found':
        'Auth not set up for this Firebase project. Enable Authentication and use the Web API key from the same project.',
      'auth/operation-not-allowed':
        'Email/Password sign-in is disabled. Enable it in Firebase → Authentication → Sign-in method.',
      'auth/invalid-api-key': 'Invalid API key (VITE_FIREBASE_API_KEY).',
      'auth/invalid-email': 'Invalid email format.',
      'auth/user-not-found': 'No account exists with this email.',
      'auth/wrong-password': 'Incorrect password.',
      'auth/too-many-requests': 'Too many attempts. Try again later.',
    };
    setErr(map[e?.code] || e?.message || 'Sign-in failed');
  }
}
  return (
    <Container maxWidth="sm" sx={{ mt: 10 }}>
      <Paper sx={{ p: 3 }}>
        {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}
        <Typography variant="h6" sx={{ mb: 2 }}>{mode === 'login' ? 'Login' : 'Register'}</Typography>
        <Stack spacing={2}>
          <TextField label="Email" value={email} onChange={(e)=>setEmail(e.target.value)} />
          <TextField label="Password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
          <Stack direction="row" spacing={1}>
            <Button variant="contained" onClick={submit}>{mode === 'login' ? 'Login' : 'Register'}</Button>
            <Button onClick={()=>setMode(mode==='login'?'register':'login')}>Switch to {mode==='login'?'Register':'Login'}</Button>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
}

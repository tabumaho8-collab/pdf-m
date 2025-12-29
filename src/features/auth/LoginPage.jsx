import { Box, Typography, Button, Paper } from '@mui/material';
import { useAuth } from './useAuth.js';

function LoginPage() {
  const { loginWithGoogle } = useAuth();

  const handleLogin = async () => {
    console.log('[LoginPage.jsx] handleLogin: ログインボタンがクリックされました。');
    try {
      await loginWithGoogle();
      // 成功した場合、AuthContextのonAuthStateChangedが検知してApp.jsxが自動で画面遷移させる
      console.log('[LoginPage.jsx] handleLogin: loginWithGoogleの呼び出しが完了しました。');
    } catch (error) {
      console.error("[LoginPage.jsx] handleLogin: Googleログインに失敗しました:", error);
      alert("ログインに失敗しました。ポップアップがブロックされていないか確認してください。");
    }
  };

  console.log('[LoginPage.jsx] Render: レンダリングします。');

  return (
    <Box sx={{ display: 'grid', placeItems: 'center', height: '100%' }}>
      <Paper elevation={3} sx={{ padding: 4, borderRadius: 2, textAlign: 'center', backgroundColor: '#8adfb7ff' }}>
        <Typography variant="h5" component="h1" gutterBottom fontWeight="bold" color="white">
          プロジェクト・ペーパーレス
        </Typography>
        <Typography variant="body2" color="white" sx={{ mb: 3 }}>
          定型書類への手書き作業を撲滅し、未来の働き方を実現する。
        </Typography>
        <Button
          variant="contained"
          onClick={handleLogin}
          sx={{
            backgroundColor: '#f76f6fff', color: 'white', fontWeight: 'bold',
            paddingX: 4, paddingY: 1, '&:hover': { backgroundColor: '#f76f6fff' },
            '&:focus': { outline: '2px solid #f76f6fff' },
          }}
        >
          Googleアカウントでログイン
        </Button>
      </Paper>
    </Box>
  );
}

export default LoginPage;
// src/components/MaintenancePage.jsx (新規作成)

import { Box, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

export default function MaintenancePage() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <Typography variant="h2" fontWeight="bold">
        🚧 ただいま準備中です 🚧
      </Typography>
      <Typography sx={{ my: 2 }}>
        この機能は現在開発中です。完成まで今しばらくお待ちください。
      </Typography>
      <Button variant="contained" onClick={() => navigate(-1)}>
        前の画面に戻る
      </Button>
    </Box>
  );
}
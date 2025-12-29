import { useState, useEffect } from 'react';
// ★★★ 修正点1: List関連のコンポーネントをインポート ★★★
import { Box, Typography, Button, Paper, List, ListItem, ListItemButton, ListItemText } from '@mui/material';
import { collection, query, onSnapshot, orderBy } from "firebase/firestore"; 
import { db } from '../../firebase';
import CompanyForm from './CompanyForm';

export default function CompanyPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'companies'), orderBy('nameKana', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const companiesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCompanies(companiesData);
      setLoading(false);
    }, (error) => {
      console.error("[CompanyPage.jsx] データ取得エラー:", error);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleNewCompany = () => { setSelectedCompany({ id: 'new' }); };
  const handleSaveSuccess = () => { setSelectedCompany(null); };
  const handleSelectCompany = (company) => { setSelectedCompany(company); };

  return (
    <Paper sx={{ width: '100%', height: '100%', overflow: 'hidden', backgroundColor: '#8adfb7', borderRadius: 0, boxShadow: 'none' }}>
      <Box sx={{ display: 'flex', height: '100%' }}>
        
        {/* --- 左側の会社リストエリア --- */}
        <Box sx={{ width: '400px', borderRight: '10px solid white', display: 'flex', flexDirection: 'column' }}>
          
          {/* ヘッダー */}
          <Box sx={{ p: 2, borderBottom: '10px solid white' }}>
            <Typography variant="h6" color="white" fontWeight="bold">会社リスト</Typography>
            <Button onClick={handleNewCompany} variant="outlined" fullWidth sx={actionButtonStyles}>
              [+] 新規登録
            </Button>
          </Box>
          
          {/* ★★★ 修正点2: PaperのmapをListとListItemButtonの構造に変更 ★★★ */}
          <List sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
            {loading ? <Typography color="white">読み込み中...</Typography> : companies.map((company) => (
              <ListItem key={company.id} disablePadding sx={{ mb: 1 }}>
                <ListItemButton 
                  onClick={() => handleSelectCompany(company)} 
                  selected={selectedCompany?.id === company.id} 
                  sx={listItemButtonStyles}
                >
                  <ListItemText 
                    primary={company.name}
                    secondary={`法人番号: ${company.number || '未設定'}`}
                    primaryTypographyProps={{ variant: 'h6', fontWeight: 'bold' }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
        
        {/* --- 右側のフォームエリア --- */}
        <Box sx={{ flexGrow: 1 }}>
          <CompanyForm selectedCompany={selectedCompany} onSaveSuccess={handleSaveSuccess} />
        </Box>

      </Box>
    </Paper>
  );
}

// ★★★ 修正点3: EmployeePageからスタイル定義をコピー ★★★
const actionButtonStyles = {
  mt: 1, color: '#006400', borderColor: '#006400', borderWidth: 2, fontWeight: 'bold', backgroundColor: 'white',
  '&:hover': { backgroundColor: '#006400', borderColor: '#006400', color: 'white' }
};

const listItemButtonStyles = {
  border: '2px solid #ffd250', borderRadius: '8px', 
  '& .MuiListItemText-primary': { color: 'white' },
  '& .MuiListItemText-secondary': { color: 'rgba(255, 255, 255, 0.8)' },
  '&.Mui-selected': {
    backgroundColor: '#fff58c', '&:hover': { backgroundColor: '#fff58c' },
    '& .MuiListItemText-primary, & .MuiListItemText-secondary': { color: '#006400' }
  },
};
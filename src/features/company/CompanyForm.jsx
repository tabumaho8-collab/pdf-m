import { useState, useEffect } from 'react';
import { Box, TextField, Button, Grid, Typography, Paper } from '@mui/material';
import { doc, setDoc } from "firebase/firestore"; 
import { db } from '../../firebase';

export default function CompanyForm({ selectedCompany, onSaveSuccess }) {
  const initialValues = {
    name: '',
    nameKana: '', // 追加
    number: '', 
    repTitle: '', 
    repLastName: '', 
    repFirstName: '', 
    repLastNameKana: '', 
    repFirstNameKana: '', 
    postalCode: '',
    address: '',
    phone: '',
    fax: '',
    laborInsuranceNum: '',
    employmentInsuranceNum: '',
  };

  const [formData, setFormData] = useState(initialValues);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (selectedCompany && selectedCompany.id !== 'new') {
      setFormData({ ...initialValues, ...selectedCompany });
    } else {
      setFormData(initialValues);
    }
  }, [selectedCompany]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!formData.name) {
      alert("会社名は必須です");
      return;
    }
    setIsSaving(true);
    try {
      const docId = selectedCompany.id === 'new' ? `company_${Date.now()}` : selectedCompany.id;
      await setDoc(doc(db, "companies", docId), formData);
      alert("保存しました！");
      onSaveSuccess();
    } catch (error) {
      console.error("保存エラー:", error);
      alert("保存に失敗しました");
    } finally {
      setIsSaving(false);
    }
  };

  if (!selectedCompany) {
    return (
      <Box sx={{ p: 4, textAlign: 'center', color: 'white' }}>
        <Typography variant="h6">左のリストから会社を選択するか、<br/>新規登録ボタンを押してください。</Typography>
      </Box>
    );
  }

  return (
    <Paper sx={{ p: 3, m: 2, backgroundColor: 'rgba(255,255,255,0.9)', height: '90%', overflowY: 'auto' }}>
      <Typography variant="h6" gutterBottom fontWeight="bold" color="#006400">
        {selectedCompany.id === 'new' ? '新規会社登録' : '会社情報編集'}
      </Typography>
      
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TextField fullWidth label="会社名" name="name" value={formData.name} onChange={handleChange} required />
        </Grid>
        {/* 追加: 会社名カナ */}
        <Grid item xs={12}>
          <TextField fullWidth label="会社名(フリガナ)" name="nameKana" value={formData.nameKana} onChange={handleChange} />
        </Grid>
        
        <Grid item xs={12}>
          <TextField fullWidth label="法人番号" name="number" value={formData.number} onChange={handleChange} />
        </Grid>
        
        <Grid item xs={12}><Typography variant="subtitle2" sx={{ mt: 1, borderBottom: '1px solid #ccc' }}>代表者情報</Typography></Grid>
        <Grid item xs={12}>
          <TextField fullWidth label="役職 (例: 代表取締役)" name="repTitle" value={formData.repTitle} onChange={handleChange} />
        </Grid>
        <Grid item xs={6}>
          <TextField fullWidth label="代表者 姓" name="repLastName" value={formData.repLastName} onChange={handleChange} />
        </Grid>
        <Grid item xs={6}>
          <TextField fullWidth label="代表者 名" name="repFirstName" value={formData.repFirstName} onChange={handleChange} />
        </Grid>
        <Grid item xs={6}>
          <TextField fullWidth label="代表者 姓(カナ)" name="repLastNameKana" value={formData.repLastNameKana} onChange={handleChange} />
        </Grid>
        <Grid item xs={6}>
          <TextField fullWidth label="代表者 名(カナ)" name="repFirstNameKana" value={formData.repFirstNameKana} onChange={handleChange} />
        </Grid>

        <Grid item xs={12}><Typography variant="subtitle2" sx={{ mt: 1, borderBottom: '1px solid #ccc' }}>所在地・連絡先</Typography></Grid>
        <Grid item xs={4}>
          <TextField fullWidth label="郵便番号" name="postalCode" value={formData.postalCode} onChange={handleChange} />
        </Grid>
        <Grid item xs={12}>
          <TextField fullWidth label="所在地" name="address" value={formData.address} onChange={handleChange} />
        </Grid>
        <Grid item xs={6}>
          <TextField fullWidth label="電話番号" name="phone" value={formData.phone} onChange={handleChange} />
        </Grid>
        <Grid item xs={6}>
          <TextField fullWidth label="FAX番号" name="fax" value={formData.fax} onChange={handleChange} />
        </Grid>

        <Grid item xs={12}><Typography variant="subtitle2" sx={{ mt: 1, borderBottom: '1px solid #ccc' }}>保険番号等</Typography></Grid>
        <Grid item xs={6}>
          <TextField fullWidth label="労働保険番号" name="laborInsuranceNum" value={formData.laborInsuranceNum} onChange={handleChange} />
        </Grid>
        <Grid item xs={6}>
          <TextField fullWidth label="雇用保険事業所番号" name="employmentInsuranceNum" value={formData.employmentInsuranceNum} onChange={handleChange} />
        </Grid>
      </Grid>

      <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
        <Button variant="contained" onClick={handleSave} disabled={isSaving} sx={{ backgroundColor: '#006400', fontWeight: 'bold' }}>
          {isSaving ? '保存中...' : '保 存'}
        </Button>
      </Box>
    </Paper>
  );
}
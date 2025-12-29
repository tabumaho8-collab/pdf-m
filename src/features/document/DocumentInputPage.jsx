import { useState, useEffect } from 'react';
import { Box, Typography, Paper, FormControl, InputLabel, Select, MenuItem, Button } from '@mui/material';
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { ref, getBytes } from "firebase/storage";
import { db, storage } from '../../firebase';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';

export default function DocumentInputPage() {
  const [templates, setTemplates] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const tmplSnap = await getDocs(query(collection(db, 'templates'), orderBy('createdAt', 'desc')));
        setTemplates(tmplSnap.docs.map(d => ({ id: d.id, ...d.data() })));
        const compSnap = await getDocs(collection(db, 'companies'));
        setCompanies(compSnap.docs.map(d => ({ id: d.id, ...d.data() })));
        const empSnap = await getDocs(collection(db, 'employees'));
        setEmployees(empSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (error) {
        console.error("データ取得エラー:", error);
      }
    };
    fetchData();
  }, []);

  const handleGeneratePDF = async () => {
    if (!selectedTemplate || !selectedCompany || !selectedEmployee) {
      alert("すべての項目を選択してください。");
      return;
    }
    setIsGenerating(true);

    try {
      const templateData = templates.find(t => t.id === selectedTemplate);
      const companyData = companies.find(c => c.id === selectedCompany);
      const employeeData = employees.find(e => e.id === selectedEmployee);

      const pdfRef = ref(storage, templateData.pdfPath);
      const pdfBytes = await getBytes(pdfRef);
      const pdfDoc = await PDFDocument.load(pdfBytes);
      
      pdfDoc.registerFontkit(fontkit);
      let customFont;
      try {
        const fontBytes = await fetch('/fonts/NotoSansJP-Regular.ttf').then(res => res.arrayBuffer());
        customFont = await pdfDoc.embedFont(fontBytes);
      } catch (e) {
        console.warn("日本語フォントなし。標準フォントを使用します。");
        customFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
      }
      
      const pages = pdfDoc.getPages();
      const firstPage = pages[0];

      templateData.fields.forEach(field => {
        const [category, key] = field.dataKey.split('.'); 
        let textValue = '';
        if (category === 'company') textValue = companyData[key] || '';
        else if (category === 'employee') textValue = employeeData[key] || '';

        if (textValue) {
            firstPage.drawText(String(textValue), {
                x: field.x,
                y: field.y, 
                size: field.fontSize || 10,
                font: customFont,
                color: rgb(0, 0, 0),
            });
        }
      });

      const pdfDataUri = await pdfDoc.saveAsBase64({ dataUri: true });
      setPreviewUrl(pdfDataUri);

    } catch (error) {
      console.error("PDF生成エラー:", error);
      alert("PDF生成失敗。");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Paper sx={{ width: '100%', height: '100%', backgroundColor: '#fff8dc', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2, backgroundColor: '#f0e68c', borderBottom: '1px solid #ccc' }}>
        <Typography variant="h6" fontWeight="bold" color="#556b2f">帳票作成 (PDF発行)</Typography>
      </Box>
      <Box sx={{ flexGrow: 1, display: 'flex', p: 2, gap: 2 }}>
        <Paper sx={{ width: '350px', p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <FormControl fullWidth>
            <InputLabel>1. テンプレート選択</InputLabel>
            <Select value={selectedTemplate} label="1. テンプレート選択" onChange={(e) => setSelectedTemplate(e.target.value)}>
              {templates.map(t => <MenuItem key={t.id} value={t.id}>{t.templateName}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel>2. 会社選択</InputLabel>
            <Select value={selectedCompany} label="2. 会社選択" onChange={(e) => setSelectedCompany(e.target.value)}>
              {companies.map(c => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel>3. 社員選択</InputLabel>
            <Select value={selectedEmployee} label="3. 社員選択" onChange={(e) => setSelectedEmployee(e.target.value)}>
              {employees.map(e => <MenuItem key={e.id} value={e.id}>{e.lastName} {e.firstName}</MenuItem>)}
            </Select>
          </FormControl>
          <Button variant="contained" size="large" onClick={handleGeneratePDF} disabled={isGenerating} sx={{ mt: 'auto', backgroundColor: '#d2691e', fontWeight: 'bold' }}>
            {isGenerating ? '生成中...' : 'PDFを作成する'}
          </Button>
        </Paper>
        <Box sx={{ flexGrow: 1, border: '2px dashed #ccc', display: 'grid', placeItems: 'center', backgroundColor: '#fdf5e6' }}>
          {previewUrl ? <iframe src={previewUrl} width="100%" height="100%" style={{ border: 'none' }} title="PDF Preview" /> : <Typography color="textSecondary">ここにPDFが表示されます</Typography>}
        </Box>
      </Box>
    </Paper>
  );
}
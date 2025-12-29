// src/theme/theme.js

import { createTheme } from '@mui/material/styles';

// 指定されたカラーパレット
const palette = {
  primary: {
    main: '#c0e2d2', // メイン背景色
    contrastText: '#ffffff',
  },
  secondary: {
    main: '#f7bfa9', // ボタン色
    contrastText: '#ffffff',
  },
  highlight: {
    border: '#ffd250',      // 黄色枠線 (タイポを修正)
    selectedBg: '#fff58c',   // 選択時背景
    inputFocusBg: '#fff5c9', // 入力項目選択時背景
  },
  white: '#ffffff',
  black: '#000000',
};

// MUIテーマを拡張してカスタムカラーを追加
const theme = createTheme({
  palette: {
    primary: {
      main: palette.primary.main,
      contrastText: palette.primary.contrastText,
    },
    secondary: {
      main: palette.secondary.main,
      contrastText: palette.secondary.contrastText,
    },
    // highlightのようなカスタムカラーは、コンポーネント側で直接参照する
    // ためにテーマのトップレベルにも定義しておくと便利
    custom: {
      highlight: palette.highlight,
      white: palette.white,
      black: palette.black,
    },
  },
  components: {
    // 全てのMuiButtonコンポーネントに適用されるデフォルトスタイル
    MuiButton: {
      styleOverrides: {
        root: {
          color: palette.black, // ボタンの文字色を黒に
          fontWeight: 'bold',
        },
        containedSecondary: {
            color: palette.black, // ログアウトボタンなどの文字色も黒に
        }
      },
    },
  },
});

export default theme;
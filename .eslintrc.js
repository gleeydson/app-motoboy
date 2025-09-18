module.exports = {
  root: true,
  extends: [
    'universe/native',
    'universe/shared/typescript-analysis'
  ],
  parserOptions: {
    project: './tsconfig.json',
    tsconfigRootDir: __dirname,
  },
  rules: {
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    '@typescript-eslint/no-throw-literal': 'off',
    '@typescript-eslint/prefer-nullish-coalescing': 'off',
    'prettier/prettier': 'off',
    'react/react-in-jsx-scope': 'off'
  },
};

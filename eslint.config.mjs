import tseslint from 'typescript-eslint';

export default tseslint.config(
	{
		files: ['src/**/*.ts'],
		extends: [...tseslint.configs.recommended],
		rules: {
			curly: 'warn',
			eqeqeq: 'warn',
			semi: 'warn',
		},
	},
	{
		ignores: ['dist', 'out'],
	},
);

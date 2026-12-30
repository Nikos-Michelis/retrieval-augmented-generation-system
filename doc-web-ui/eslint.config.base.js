// Base ESLint config for React apps built from claude-templates.
// A project's eslint.config.js spreads this and adds only what is specific to it:
//   import base from './eslint.config.base.js'
//   export default [...base]
import path from 'node:path'
import js from '@eslint/js'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import reactHooks from 'eslint-plugin-react-hooks'
import pluginQuery from '@tanstack/eslint-plugin-query'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const REACT_HOOKS = [
  'use', 'useState', 'useReducer', 'useEffect', 'useLayoutEffect', 'useInsertionEffect',
  'useMemo', 'useCallback', 'useRef', 'useContext', 'useImperativeHandle',
  'useTransition', 'startTransition', 'useDeferredValue', 'useSyncExternalStore',
  'useActionState', 'useOptimistic', 'useId',
]
const MOTION_HOOKS = [
  'useScroll', 'useTransform', 'useSpring', 'useMotionValue', 'useMotionValueEvent',
  'useInView', 'useAnimate', 'useAnimation', 'useReducedMotion', 'useVelocity',
]

// A feature's hooks are imported only from inside that feature.
// Resolves relative imports and the `@/` alias (= src/).
const featureHooksBoundary = {
  meta: {
    type: 'problem',
    messages: {
      crossFeature: "'{{source}}' is a hook of feature '{{feature}}'. Use it only inside that feature, or move it to src/common/hooks/.",
    },
    schema: [],
  },
  create(context) {
    const file = context.filename.split(path.sep).join('/')
    const srcIndex = file.lastIndexOf('/src/')
    if (srcIndex === -1) return {}
    const srcRoot = file.slice(0, srcIndex + 4)
    const ownFeature = file.slice(srcIndex).match(/^\/src\/features\/([^/]+)\//)?.[1]

    function check(node) {
      const source = node.source?.value
      if (typeof source !== 'string') return
      let target
      if (source.startsWith('@/')) target = `${srcRoot}/${source.slice(2)}`
      else if (source.startsWith('.')) target = path.posix.join(path.posix.dirname(file), source)
      else return
      const feature = target.slice(srcRoot.length).match(/^\/features\/([^/]+)\/hooks(\/|$)/)?.[1]
      if (feature && feature !== ownFeature) {
        context.report({ node, messageId: 'crossFeature', data: { source, feature } })
      }
    }
    return { ImportDeclaration: check, ExportNamedDeclaration: check, ExportAllDeclaration: check }
  },
}

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'playwright-report', 'test-results'] },
  { linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: 'off' } },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended, ...tseslint.configs.recommended,
      jsxA11y.flatConfigs.recommended, ...pluginQuery.configs['flat/recommended'],
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: { 'react-hooks': reactHooks, local: { rules: { 'feature-hooks-boundary': featureHooksBoundary } } },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': ['error', {
        'ts-ignore': true, 'ts-expect-error': true, 'ts-nocheck': true, 'ts-check': false,
      }],
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      // tsc reports unused locals and parameters (noUnusedLocals/noUnusedParameters); don't report them twice.
      '@typescript-eslint/no-unused-vars': 'off',
      'no-restricted-syntax': ['error', {
        selector: "TSAsExpression > TSAsExpression[typeAnnotation.type='TSUnknownKeyword']",
        message: "No double casts ('as unknown as'). Narrow the value with a type guard.",
      }],
      'local/feature-hooks-boundary': 'error',
    },
  },
  {
    // Components hold no logic: React and Motion hooks live in hooks/ files (or context files).
    // Every .tsx outside hooks/ and context/ counts as a component, whatever folder it sits in (pages/, layout/...).
    files: ['**/*.tsx'],
    ignores: ['**/hooks/**', '**/context/**', '**/components/ui/**', '**/e2e/**'],
    rules: {
      'no-restricted-imports': ['error', {
        paths: [
          { name: 'react', importNames: REACT_HOOKS, message: 'Move this logic into a hook in a hooks/ folder.' },
          { name: 'motion/react', importNames: MOTION_HOOKS, message: 'Move this logic into a hook in a hooks/ folder.' },
        ],
      }],
      'no-restricted-syntax': ['error',
        {
          selector: "TSAsExpression > TSAsExpression[typeAnnotation.type='TSUnknownKeyword']",
          message: "No double casts ('as unknown as'). Narrow the value with a type guard.",
        },
        {
          selector: `MemberExpression[object.name='React'][property.name=/^(${REACT_HOOKS.join('|')})$/]`,
          message: 'Move this logic into a hook in a hooks/ folder.',
        },
      ],
    },
  },
  {
    files: ['**/*.{js,mjs,cjs}', '**/e2e/**', '**/*.config.ts'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.node },
  },
)

/**
 * @golden-path — não edite diretamente.
 *
 * Hook bundle entry. Updates come via @hook-sdk/template + Skill 4
 * (sync-creator-from-product). To customize:
 *
 *   • Login / Signup / Forgot / Reset / Paywall → edit src/screens/*.tsx
 *     (using headless hooks from @hook-sdk/template). Already wired below
 *     as <AppRoot> props.
 *   • Authed routes / providers / router → src/screens/AppShell.tsx.
 *   • Theme / copy / slug / pricing → app.config.json.
 *
 * Direct edits to this file require the `template-update` PR label
 * (CI blocks otherwise). See docs/19-golden-template.md.
 */
import './src/i18n';
import appConfig from './app.config.json';
import { AppRoot } from '@hook-sdk/template';
import SignIn from './src/screens/SignIn';
import Signup from './src/screens/Signup';
import Forgot from './src/screens/Forgot';
import Reset from './src/screens/Reset';
import PaywallOverride from './src/screens/PaywallOverride';
import AppShell from './src/screens/AppShell';
import './src/index.css';

export default function App() {
  return (
    <AppRoot
      config={appConfig}
      Login={SignIn}
      Signup={Signup}
      Forgot={Forgot}
      Reset={Reset}
      Paywall={PaywallOverride}
    >
      <AppShell />
    </AppRoot>
  );
}

import Background from './components/Background';
import SwipeScreen from './components/SwipeScreen';
import './index.css';

/**
 * App — root component.
 * Renders the animated background behind the main SwipeScreen.
 */
export default function App() {
  return (
    <>
      <Background />
      <SwipeScreen />
    </>
  );
}

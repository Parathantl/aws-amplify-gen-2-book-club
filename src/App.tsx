import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import BookDashboard from './components/BookDashboard';

function App() {
  return (
    <Authenticator>
      {({ signOut, user }) => (
        <div className="app-container">
          <header className="app-header">
            <h1>📚 Book Club</h1>
            <div className="user-info">
              <span>Welcome, {user?.signInDetails?.loginId}</span>
              <button onClick={signOut}>Sign Out</button>
            </div>
          </header>
          <main>
            <BookDashboard />
          </main>
        </div>
      )}
    </Authenticator>
  );
}

export default App;

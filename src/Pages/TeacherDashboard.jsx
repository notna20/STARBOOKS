export default function TeacherDashboard() {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <div style={styles.container}>
        <header style={{...styles.header, display: "flex", justifyContent: "space-between", alignItems: "center"}}>
          <div>
            <h1 style={{ margin: "0 0 5px 0" }}>Teacher Dashboard</h1>
            <p style={{ margin: 0 }}>Welcome to the STARBOOKS Educator Portal</p>
          </div>
          <div style={{ flex: 1, display: "flex", justifyContent: "flex-end", paddingLeft: "20px" }}>
            <input 
              type="text" 
              placeholder="Search class sections, modules..." 
              style={{
                width: "100%",
                maxWidth: "400px",
                padding: "10px 16px",
                borderRadius: "20px",
                border: "1px solid #ccc",
                outline: "none",
                fontSize: "14px",
                backgroundColor: "#f9fafb"
              }} 
            />
          </div>
        </header>

        <div style={styles.grid}>
          {/* Placeholder for Student Stats */}
          <div style={styles.card}>
            <h2>Class Overview</h2>
            <p>
              <strong>Total Students:</strong> 24
            </p>
            <p>
              <strong>Active Today:</strong> 15
            </p>
          </div>

          {/* Placeholder for Recent Activity */}
          <div style={styles.card}>
            <h2>Recent Activity</h2>
            <ul style={{ paddingLeft: "20px" }}>
              <li>Juan D. completed "Science Module 1"</li>
              <li>Maria C. submitted an assignment</li>
              <li>New module materials uploaded</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          textAlign: "center",
          padding: "1rem",
          marginTop: "auto",
          backgroundColor: "#1e3a5f",
          color: "white",
          fontSize: "0.875rem",
        }}
      >
        Starbooks prototype Restart 2026
      </div>
    </div>
  );
}

// Basic inline styles to make it look organized without needing extra CSS files yet
const styles = {
  container: {
    padding: "30px",
    fontFamily: "system-ui, -apple-system, sans-serif",
    maxWidth: "1000px",
    margin: "0 auto",
    flex: 1, // Allow container to grow if needed, but not strictly required
  },
  header: {
    borderBottom: "2px solid #eaeaea",
    paddingBottom: "15px",
    marginBottom: "25px",
  },
  grid: {
    display: "flex",
    gap: "20px",
    flexWrap: "wrap",
  },
  card: {
    flex: "1 1 300px",
    padding: "20px",
    border: "1px solid #e0e0e0",
    borderRadius: "8px",
    backgroundColor: "#f9f9f9",
    boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
  },
};

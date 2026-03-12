export const DATABASE = [
  {
    branch: "Mechanical", branch_id: 1, icon: "⚙️", color: "#f59e0b",
    chapters: [
      {
        chapter: "Thermodynamics", chapter_id: 1,
        topics: [
          {
            topic: "First Law of Thermodynamics", topic_id: 101,
            notes: [
              { id: 1001, order: 1, title: "Definition & Statement", content: `The <strong>First Law of Thermodynamics</strong> states that energy can neither be created nor destroyed — it can only be converted from one form to another.<br/><br/>Mathematically:<div class="formula-block"><span class="formula">ΔU = Q − W</span></div><ul><li><span class="formula">ΔU</span> = Change in internal energy (Joules)</li><li><span class="formula">Q</span> = Heat added to the system (Joules)</li><li><span class="formula">W</span> = Work done by the system (Joules)</li></ul>This is the <strong>conservation of energy</strong> applied to thermodynamic systems.` },
              { id: 1002, order: 2, title: "Sign Convention", content: `<div class="note-box"><strong>📌 Sign Rules:</strong><ul><li>Heat INTO system → <span class="formula">Q = +ve</span></li><li>Heat OUT of system → <span class="formula">Q = −ve</span></li><li>Work BY system → <span class="formula">W = +ve</span></li><li>Work ON system → <span class="formula">W = −ve</span></li></ul></div>This convention is used in most engineering textbooks (IUPAC differs).` },
              { id: 1003, order: 3, title: "Worked Example", content: `<div class="example-block"><div class="example-label">📝 Example Problem</div><strong>Problem:</strong> A gas absorbs 200 J of heat and does 80 J of work. Find ΔU.<br/><br/><strong>Given:</strong> <span class="formula">Q = +200 J</span>, <span class="formula">W = +80 J</span><br/><br/><strong>Solution:</strong><div class="formula-block"><span class="formula">ΔU = Q − W = 200 − 80 = 120 J</span></div><strong>∴ Internal energy increases by 120 J ✓</strong></div>` }
            ]
          },
          {
            topic: "Entropy & Second Law", topic_id: 102,
            notes: [
              { id: 1004, order: 1, title: "Concept of Entropy", content: `<strong>Entropy (S)</strong> measures the degree of <strong>disorder or randomness</strong> in a system.<div class="formula-block"><span class="formula">ΔS = Q_rev / T</span></div><ul><li><span class="formula">Q_rev</span> = Heat in reversible process (J)</li><li><span class="formula">T</span> = Absolute temperature (K)</li><li>Units: <span class="formula">J/K</span></li></ul>Entropy always increases in spontaneous processes.` },
              { id: 1005, order: 2, title: "Second Law Statement", content: `<div class="note-box"><strong>Entropy Statement:</strong> The total entropy of an isolated system never decreases.<div class="formula-block"><span class="formula">ΔS_universe ≥ 0</span></div></div><ul><li>Reversible: <span class="formula">ΔS = 0</span></li><li>Irreversible: <span class="formula">ΔS &gt; 0</span></li><li>Explains why heat flows <strong>hot → cold</strong> naturally</li></ul>` },
              { id: 1006, order: 3, title: "Entropy Example", content: `<div class="example-block"><div class="example-label">📝 Example Problem</div><strong>Problem:</strong> 500 J added reversibly at 250 K. Find ΔS.<br/><br/><strong>Given:</strong> <span class="formula">Q_rev = 500 J</span>, <span class="formula">T = 250 K</span><div class="formula-block"><span class="formula">ΔS = 500 / 250 = 2 J/K</span></div><strong>∴ Entropy increases by 2 J/K ✓</strong></div>` }
            ]
          }
        ]
      },
      {
        chapter: "Fluid Mechanics", chapter_id: 2,
        topics: [
          {
            topic: "Bernoulli's Principle", topic_id: 201,
            notes: [
              { id: 2001, order: 1, title: "Bernoulli's Equation", content: `For steady, incompressible, non-viscous flow along a streamline:<div class="formula-block"><span class="formula">P + ½ρv² + ρgh = constant</span></div><ul><li><span class="formula">P</span> = Static pressure (Pa)</li><li><span class="formula">ρ</span> = Fluid density (kg/m³)</li><li><span class="formula">v</span> = Flow velocity (m/s)</li><li><span class="formula">h</span> = Height above datum (m)</li></ul>` },
              { id: 2002, order: 2, title: "Applications", content: `Real-world applications of Bernoulli's principle:<ul><li><strong>Aircraft Lift:</strong> Faster air above wing → lower pressure → net upward force</li><li><strong>Venturi Meter:</strong> Narrowing causes speed ↑ → pressure ↓ → flow measurement</li><li><strong>Carburetor:</strong> Low pressure at throat draws fuel into airstream</li></ul><div class="note-box">⚠️ <strong>Assumptions:</strong> Steady flow, incompressible, no viscosity, along streamline</div>` }
            ]
          },
          {
            topic: "Continuity Equation", topic_id: 202,
            notes: [
              { id: 2003, order: 1, title: "Mass Conservation", content: `For steady incompressible flow, volumetric flow rate is constant:<div class="formula-block"><span class="formula">A₁v₁ = A₂v₂ = Q</span></div><ul><li><span class="formula">A</span> = Cross-sectional area (m²)</li><li><span class="formula">v</span> = Velocity (m/s)</li><li><span class="formula">Q</span> = Volumetric flow rate (m³/s)</li></ul><div class="note-box">💡 Pipe narrows → area ↓ → velocity ↑ to conserve mass</div>` },
              { id: 2004, order: 2, title: "Pipe Flow Example", content: `<div class="example-block"><div class="example-label">📝 Example</div><strong>Problem:</strong> Pipe narrows d₁=0.4m → d₂=0.2m, v₁=2 m/s. Find v₂.<br/><br/><span class="formula">A₁ = π(0.2)² = 0.1257 m²</span><br/><span class="formula">A₂ = π(0.1)² = 0.0314 m²</span><div class="formula-block"><span class="formula">v₂ = A₁v₁/A₂ = (0.1257×2)/0.0314 = 8 m/s</span></div><strong>∴ Velocity increases 4× when area reduces 4× ✓</strong></div>` }
            ]
          }
        ]
      }
    ]
  },
  {
    branch: "Civil", branch_id: 2, icon: "🏗️", color: "#06b6d4",
    chapters: [
      {
        chapter: "Structural Analysis", chapter_id: 3,
        topics: [
          {
            topic: "Bending Moment", topic_id: 301,
            notes: [
              { id: 3001, order: 1, title: "Definition", content: `<strong>Bending Moment (BM)</strong> at any section = algebraic sum of moments of all forces on either side.<div class="formula-block"><span class="formula">BM = Σ(Force × Distance)</span></div><strong>Units:</strong> N·m or kN·m<div class="note-box"><strong>Sign Convention:</strong><ul><li>Sagging (concave up) → <span class="formula">+ve BM</span></li><li>Hogging (concave down) → <span class="formula">−ve BM</span></li></ul></div>` },
              { id: 3002, order: 2, title: "SS Beam with UDL", content: `For simply supported beam with UDL of w kN/m, span L:<br/><br/><strong>Max BM at centre:</strong><div class="formula-block"><span class="formula">M_max = wL² / 8</span></div><strong>BM at distance x from support:</strong><div class="formula-block"><span class="formula">M_x = (wLx/2) − (wx²/2)</span></div>BMD is <strong>parabolic</strong> in shape.` },
              { id: 3003, order: 3, title: "Point Load Example", content: `<div class="example-block"><div class="example-label">📝 Example</div><strong>Problem:</strong> SS beam, span=6m, point load=30 kN at midspan.<br/><br/><strong>Reactions:</strong><div class="formula-block"><span class="formula">R_A = R_B = 30/2 = 15 kN</span></div><strong>Max BM at centre:</strong><div class="formula-block"><span class="formula">M_max = 15 × 3 = 45 kN·m ✓</span></div></div>` }
            ]
          },
          {
            topic: "Shear Force", topic_id: 302,
            notes: [
              { id: 3004, order: 1, title: "Shear Force Concept", content: `<strong>Shear Force (SF)</strong> at a section = algebraic sum of transverse forces on either side.<br/><br/><strong>Key relationships:</strong><div class="formula-block"><span class="formula">dM/dx = V (Shear Force)</span></div><div class="formula-block"><span class="formula">dV/dx = −w (Load intensity)</span></div><div class="note-box">💡 Where SF = 0, Bending Moment is <strong>maximum</strong></div>` },
              { id: 3005, order: 2, title: "SFD Example", content: `<div class="example-block"><div class="example-label">📝 Example</div><strong>SS beam 8m, UDL = 10 kN/m</strong><div class="formula-block"><span class="formula">R_A = R_B = 10×8/2 = 40 kN</span></div><ul><li>At A: <span class="formula">V = +40 kN</span></li><li>At x: <span class="formula">V_x = 40 − 10x</span></li><li>At midspan: <span class="formula">V = 0</span></li><li>At B: <span class="formula">V = −40 kN</span></li></ul>SFD is <strong>linear</strong>, zero at midspan ✓</div>` }
            ]
          }
        ]
      },
      {
        chapter: "Concrete Technology", chapter_id: 4,
        topics: [
          {
            topic: "Mix Design", topic_id: 401,
            notes: [
              { id: 4001, order: 1, title: "Water-Cement Ratio", content: `The <strong>W/C ratio</strong> is the most critical factor for concrete strength.<div class="formula-block"><span class="formula">W/C = Mass of water / Mass of cement</span></div><div class="note-box"><ul><li>Lower W/C → <strong>Higher strength</strong>, less workability</li><li>Higher W/C → <strong>More workable</strong>, lower strength</li><li>Typical range: <span class="formula">0.4 to 0.6</span></li></ul></div>` },
              { id: 4002, order: 2, title: "Concrete Grades", content: `Grades = M + characteristic 28-day strength (N/mm²):<ul><li><span class="formula">M15</span> → 15 N/mm² — Plain concrete (PCC)</li><li><span class="formula">M20</span> → 20 N/mm² — General RCC</li><li><span class="formula">M25</span> → 25 N/mm² — Moderate exposure</li><li><span class="formula">M30</span> → 30 N/mm² — Severe exposure</li></ul><div class="note-box">📌 IS 456:2000 recommends minimum <strong>M20</strong> for RCC.</div>` }
            ]
          }
        ]
      }
    ]
  },
  {
    branch: "Electrical", branch_id: 3, icon: "⚡", color: "#8b5cf6",
    chapters: [
      {
        chapter: "Circuit Theory", chapter_id: 5,
        topics: [
          {
            topic: "Ohm's & Kirchhoff's Laws", topic_id: 501,
            notes: [
              { id: 5001, order: 1, title: "Ohm's Law", content: `Current through a conductor is proportional to voltage across it (constant temperature).<div class="formula-block"><span class="formula">V = I × R</span></div><ul><li><span class="formula">V</span> = Voltage (Volts)</li><li><span class="formula">I</span> = Current (Amperes)</li><li><span class="formula">R</span> = Resistance (Ω)</li></ul><strong>Power:</strong><div class="formula-block"><span class="formula">P = VI = I²R = V²/R</span></div>` },
              { id: 5002, order: 2, title: "Kirchhoff's Laws", content: `<strong>KCL</strong> — Sum of currents at a node:<div class="formula-block"><span class="formula">ΣI_in = ΣI_out</span></div><strong>KVL</strong> — Sum of voltages in closed loop:<div class="formula-block"><span class="formula">ΣV = 0</span></div><div class="note-box">Together with Ohm's Law, these form the complete toolkit for DC circuit analysis.</div>` },
              { id: 5003, order: 3, title: "Circuit Example", content: `<div class="example-block"><div class="example-label">📝 Example</div><strong>R1=4Ω ∥ R2=6Ω, in series with R3=2Ω. V=20V</strong><div class="formula-block"><span class="formula">R_p = (4×6)/(4+6) = 2.4 Ω</span></div><div class="formula-block"><span class="formula">R_T = 2.4 + 2 = 4.4 Ω</span></div><div class="formula-block"><span class="formula">I = 20/4.4 = 4.55 A ✓</span></div></div>` }
            ]
          },
          {
            topic: "AC Circuits", topic_id: 502,
            notes: [
              { id: 5004, order: 1, title: "AC Fundamentals", content: `AC voltage varies sinusoidally with time:<div class="formula-block"><span class="formula">v(t) = V_m · sin(ωt + φ)</span></div><ul><li><span class="formula">V_m</span> = Peak voltage</li><li><span class="formula">ω = 2πf</span> = Angular frequency</li><li><span class="formula">f</span> = 50 Hz in India</li></ul><strong>RMS value:</strong><div class="formula-block"><span class="formula">V_rms = V_m / √2 = 0.707 V_m</span></div>` },
              { id: 5005, order: 2, title: "Impedance & Power Factor", content: `<strong>Impedance in RLC circuit:</strong><div class="formula-block"><span class="formula">Z = √(R² + (X_L − X_C)²)</span></div><ul><li><span class="formula">X_L = ωL</span> — Inductive reactance</li><li><span class="formula">X_C = 1/ωC</span> — Capacitive reactance</li></ul><strong>Power Factor:</strong><div class="formula-block"><span class="formula">pf = cos φ = R/Z</span></div><ul><li>Active Power: <span class="formula">P = VI·cosφ</span> (W)</li><li>Reactive Power: <span class="formula">Q = VI·sinφ</span> (VAR)</li></ul>` }
            ]
          }
        ]
      }
    ]
  }
]

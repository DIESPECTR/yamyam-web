import sys
import os
from pathlib import Path

def test_imports():
    # Goal: Add the directory containing main.py to sys.path
    current_file = Path(__file__).resolve()
    # backend/tests/test_import.py -> parent=tests, parent.parent=backend, parent.parent.parent=ROOT
    project_root = current_file.parent.parent.parent
    
    print(f"Running test from: {current_file}")
    print(f"Project root: {project_root}")

    # Check if main.py is in root
    if (project_root / 'main.py').exists():
        if str(project_root) not in sys.path:
            sys.path.append(str(project_root))
        print(f"Added {project_root} to sys.path")
    else:
        # Fallback for old structure or different envs
        print("WARNING: Could not find main.py in project root.")

    print("Testing imports for backend.main...")
    try:
        import main
        print("✅ Import successful: backend.main")
    except ImportError as e:
        print(f"❌ ImportError: {e}")
        # Try importing as backend.main
        try:
            from backend import main
            print("✅ Import successful: backend.main (via package)")
        except ImportError as e2:
             print(f"❌ ImportError (package): {e2}")
             sys.exit(1)
    except Exception as e:
        print(f"❌ CRITICAL ERROR during import: {e}")
        sys.exit(1)

if __name__ == "__main__":
    test_imports()

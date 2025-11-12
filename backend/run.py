"""Simple script to run the application."""
import os
import sys


def main():
    """Main function to run the application."""
    # Check if .env file exists
    if not os.path.exists('.env'):
        print("Warning: .env file not found!")
        print("Please create a .env file with your OPENAI_API_KEY")
        print("You can copy .env.example to .env and add your API key")
        print("\nExample:")
        print("  cp .env.example .env")
        print("  # Then edit .env and add your API key")
        sys.exit(1)

    # Check if OPENAI_API_KEY is set
    from dotenv import load_dotenv
    load_dotenv()

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "your_api_key_here":
        print("Error: OPENAI_API_KEY not set in .env file!")
        print("Please edit .env and add your OpenAI API key")
        sys.exit(1)

    print("Starting FastAPI server...")
    print("Open http://localhost:8000 in your browser")
    print("\nPress Ctrl+C to stop the server")

    # Run the FastAPI app
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
import os
import sys
import subprocess


def clear_screen():
    print("[2J[H", end="", flush=True)  # ANSI clear screen; no shell needed


def print_header():
    print("╔══════════════════════════════════════════════════════════════╗")
    print("║               AUDIO APP - CONTROL CENTER                     ║")
    print("╚══════════════════════════════════════════════════════════════╝")


def run_script(script_name):
    if os.path.exists(script_name):
        print(f"\n[EXEC] Running {script_name}...")
        try:
            subprocess.run(["bash", script_name], check=True)
        except Exception as e:
            print(f"Error: {e}")
        input("\n[PRESS ENTER TO CONTINUE]")
    else:
        print(f"\n[ERROR] Script {script_name} not found.")
        input("\n[PRESS ENTER TO CONTINUE]")


def menu():
    while True:
        clear_screen()
        print_header()
        print("\n1. Start Application (start.sh)")
        print("2. Run Build Tests (test-build.sh)")
        print("3. View Deployment Guide")
        print("0. Back to Main Menu")

        choice = input("\nEnter choice: ")

        if choice == "1":
            run_script("start.sh")
        elif choice == "2":
            run_script("test-build.sh")
        elif choice == "3":
            print("\n--- Deployment Guide ---")
            if os.path.exists("DEPLOYMENT_GUIDE.md"):
                with open("DEPLOYMENT_GUIDE.md", "r") as f:
                    print(f.read())
            input("\n[PRESS ENTER TO CONTINUE]")
        elif choice == "0":
            sys.exit(0)


if __name__ == "__main__":
    menu()

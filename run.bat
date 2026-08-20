@echo off
echo =============================================================
echo   Building and Starting Java Swing ^& MongoDB Application...
echo =============================================================
set JDK_BIN=C:\Users\rp010\.p2\pool\plugins\org.eclipse.justj.openjdk.hotspot.jre.full.win32.x86_64_26.0.1.v20260515-2027\jre\bin

if not exist bin mkdir bin

echo Compiling Java source files...
"%JDK_BIN%\javac.exe" -cp "lib/*;src" -d bin src/FlightBookingSwingApp.java

if %errorlevel% neq 0 (
    echo [ERROR] Java compilation failed!
    pause
    exit /b %errorlevel%
)

echo Compilation successful! Starting Java Swing Application...
"%JDK_BIN%\java.exe" -cp "lib/*;bin" FlightBookingSwingApp

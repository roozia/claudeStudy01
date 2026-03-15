@REM Maven Wrapper (simplified) - delegates to system mvn
@echo off
set MAVEN_WRAPPER_JAR=.mvn\wrapper\maven-wrapper.jar

if exist "%MAVEN_WRAPPER_JAR%" (
    "%JAVA_HOME%\bin\java.exe" -jar "%MAVEN_WRAPPER_JAR%" %*
) else (
    mvn %*
)

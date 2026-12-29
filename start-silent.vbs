' Starts the Spotify Pins server in the background, with no window at all.
' Double-click it to start the server now, or let Windows run it at every login
' (see the README). If the server is already running, nothing happens.
Option Explicit
Dim shell, fso, here
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
here = fso.GetParentFolderName(WScript.ScriptFullName)
shell.CurrentDirectory = here
' 0 = hidden window, False = don't wait for it to finish
shell.Run "pythonw """ & here & "\run.py""", 0, False

New-Item -ItemType Directory -Force -Path "docs/diagrams" | Out-Null
Add-Type -AssemblyName System.Drawing
$diagrams = @{
  "use-case.png" = "Use Case - NightShift.exe`nActors: Player, DAEMON AI, Game Clock`nPlayer: Login, Join Game, Watch Cameras, Fix Camera, Survive Night";
  "class.png" = "Class Diagram - NightShift.exe`nGame owns NightManager, PowerSystem, CommandParser`nDesktopWindow -> Terminal, Camera, Door, Vent, Generator";
  "sequence.png" = "Sequence - NightShift.exe`nPlayer -> TerminalWindow -> CommandParser`n-> CameraWindow -> Animatronic -> NightManager`ncam 5, spot DAEMON, close door";
  "activity.png" = "Activity - NightShift.exe`nStart 00:00 -> Watch Cameras -> Spot DAEMON?`nClose Door / Seal Vent / Fix Cam / Restart Generator`nSurvive to 06:00 = Win, Jumpscare = Lose";
  "erd.png" = "ERD - NightShift.exe`nPLAYER -> GAME_SESSION -> NIGHT`nGAME_SESSION -> CAMERA_EVENT_LOG, SCORE`nTables: PLAYER, GAME_SESSION, NIGHT, CAMERA_EVENT_LOG, SCORE";
  "architecture.png" = "Architecture - NightShift.exe`nBrowser: Window Manager, Terminal Parser, Camera & Threat`nAPI Server: Auth, Session, Leaderboard`nPostgreSQL GameDB"
}
foreach ($key in $diagrams.Keys) {
  $bmp = New-Object System.Drawing.Bitmap(1000, 600)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.Color]::White)
  $font = New-Object System.Drawing.Font("Arial", 18)
  $g.DrawString($diagrams[$key], $font, [System.Drawing.Brushes]::Black, 30, 200)
  $bmp.Save("docs/diagrams/$key", [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
  Write-Host "made $key"
}
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$directory = $PSScriptRoot
$output = Join-Path $directory 'hoja.png'
if (Test-Path -LiteralPath $output) { throw 'La hoja PNG ya existe.' }
$records = Get-Content -Raw (Join-Path $directory 'catalogo.json') | ConvertFrom-Json
$root = (Resolve-Path (Join-Path $directory '../../..')).Path
$bitmap = [System.Drawing.Bitmap]::new(1400, 1200)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$font = [System.Drawing.Font]::new('Arial', 16)
$label = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(33,26,22))
$background = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(238,231,223))
$white = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::White)
$graphics.FillRectangle($background, 0, 0, 1400, 1200)
try {
  for ($i = 0; $i -lt $records.Count; $i++) {
    $x = ($i % 5) * 280
    $y = [int][Math]::Floor($i / 5) * 300
    $graphics.FillRectangle($white, ($x + 12), ($y + 8), 256, 256)
    [xml]$svg = Get-Content -Raw (Join-Path $root $records[$i].imagen)
    foreach ($rect in $svg.DocumentElement.ChildNodes) {
      if ($rect.LocalName -ne 'rect') { throw 'Elemento inesperado.' }
      $color = [System.Drawing.ColorTranslator]::FromHtml($rect.GetAttribute('fill'))
      $brush = [System.Drawing.SolidBrush]::new($color)
      try {
        $graphics.FillRectangle($brush, [int]($x + 12 + [int]$rect.x / 2), [int]($y + 8 + [int]$rect.y / 2), [int]([int]$rect.width / 2), [int]([int]$rect.height / 2))
      } finally { $brush.Dispose() }
    }
    $graphics.DrawString($records[$i].id, $font, $label, [single]($x + 12), [single]($y + 269))
  }
  $bitmap.Save($output, [System.Drawing.Imaging.ImageFormat]::Png)
} finally {
  $white.Dispose()
  $background.Dispose()
  $label.Dispose()
  $font.Dispose()
  $graphics.Dispose()
  $bitmap.Dispose()
}

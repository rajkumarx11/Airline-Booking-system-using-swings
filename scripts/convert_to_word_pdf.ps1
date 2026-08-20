$htmlPath = "E:\airline-booking\project_report.html"
$docxPath = "E:\airline-booking\project_report.docx"
$pdfPath = "E:\airline-booking\project_report.pdf"

Write-Host "Opening MS Word COM Object..."
$word = New-Object -ComObject Word.Application
$word.Visible = $false

try {
    Write-Host "Loading HTML document: $htmlPath"
    $doc = $word.Documents.Open($htmlPath)

    Write-Host "Exporting to MS Word (.docx)..."
    $doc.SaveAs([ref]$docxPath, [ref]16) # 16 = wdFormatXMLDocument

    Write-Host "Exporting to PDF (.pdf)..."
    $doc.SaveAs([ref]$pdfPath, [ref]17)  # 17 = wdFormatPDF

    $doc.Close()
    Write-Host "Conversion completed successfully!"
}
catch {
    Write-Error "Error during Word conversion: $_"
}
finally {
    $word.Quit()
    [System.Runtime.Interopservices.Marshal]::ReleaseComObject($word) | Out-Null
}

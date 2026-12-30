// 1. Load GEDI monthly collection and filter 2019 observations
var dataset = ee.ImageCollection('LARSE/GEDI/GEDI02_A_002_MONTHLY')
  .filterDate('2019-01-01', '2020-01-01')
  .filterBounds(argentina)

  // 2. Apply quality filters
  .map(function(im) {
    return im
      .updateMask(im.select('quality_flag').eq(1))
      .updateMask(im.select('degrade_flag').eq(0));
  })
  .select('rh95');


// 3. Define export region
var region = argentina;


// 4. Visualization parameters
var gediVis = {
  min: 1,
  max: 20,
  palette: ['darkred', 'red', 'orange', 'green', 'darkgreen']
};

Map.centerObject(argentina, 4);



// 5. Generate monthly mean images and export 
for (var month = 10; month <= 12; month++) { // Reminder last launch: 1-3
  print(month);

  // Define monthly date range
  var start = ee.Date.fromYMD(2019, month, 1);
  var end = start.advance(1, 'month');

  // Filter observations for the current month
  var monthlyCollection = dataset.filterDate(start, end);

  // Calculate monthly mean RH95
  var monthlyMean = monthlyCollection.mean();

  // Month formatted with two digits
  var monthStr = (month < 10 ? '0' : '') + month;

  // Add layer to map
  Map.addLayer(
    monthlyMean,
    gediVis,
    'GEDI RH95 Mean 2020-' + monthStr,
    false
  );

  // Export monthly image
  Export.image.toDrive({
    image: monthlyMean,
    description: 'GEDI_RH95_MEAN_2019_' + monthStr,
    folder: 'GEDI_2019_MONTHLY_' + monthStr,
    fileNamePrefix: 'GEDI_RH95_MEAN_2019_' + monthStr,
    region: region,
    scale: 25,
    maxPixels: 1e13,
    fileFormat: 'GeoTIFF'
  });

}
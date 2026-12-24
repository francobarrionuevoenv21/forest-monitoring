// 1. Load GEDI monthly collection and filter 2020 observations
var dataset = ee.ImageCollection('LARSE/GEDI/GEDI02_A_002_MONTHLY')
  .filterDate('2020-01-01', '2021-01-01')
  .filterBounds(argentina)

  // 2. Apply quality filters
  .map(function(im) {
    return im
      .updateMask(im.select('quality_flag').eq(1))
      .updateMask(im.select('degrade_flag').eq(0));
  })
  .select('rh95'); // 3. Select canopy height metric


// 4. Calculate maximum RH95 per pixel across all monthly observations in 2020
var gedi2020 = dataset.max();


// 5. Define export region
// Convert Argentina FeatureCollection to geometry.
// bounds() creates a rectangular bounding box around the geometry.
// The 1000 m argument specifies the maximum error margin for the operation.
var region = argentina//.geometry().bounds(1000);


// 6. Export maximum RH95 image as GeoTIFF
Export.image.toDrive({
  image: gedi2020,
  description: 'GEDI_RH95_MAX_2020',
  folder: 'GEDI_2020',
  fileNamePrefix: 'GEDI_RH95_MAX_2020',
  region: region,
  scale: 25,
  maxPixels: 1e13,
  fileFormat: 'GeoTIFF'
});

// 7. Visualization parameters
var gediVis = {
  min: 1,
  max: 20,
  palette: ['darkred', 'red', 'orange', 'green', 'darkgreen']
};

Map.centerObject(argentina, 4);
Map.addLayer(gedi2020, gediVis, 'GEDI RH95 Maximum 2020');
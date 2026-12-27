import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';

/// Carte OpenStreetMap, comme Leaflet sur le web
class MapView extends StatelessWidget {
  const MapView({super.key, this.point, this.onTap});
  final LatLng? point;
  final void Function(LatLng)? onTap;

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(20),
      child: SizedBox(
        height: 260,
        child: FlutterMap(
          options: MapOptions(
            initialCenter: point ?? const LatLng(36.8065, 10.1815), // Tunis
            initialZoom: 12,
            onTap: (_, p) => onTap?.call(p),
          ),
          children: [
            TileLayer(
              urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
              userAgentPackageName: 'tn.isport.mobile',
            ),
            if (point != null)
              MarkerLayer(
                markers: [
                  Marker(
                    point: point!,
                    child: const Icon(
                      Icons.location_on,
                      color: Colors.red,
                      size: 36,
                    ),
                  ),
                ],
              ),
            const SimpleAttributionWidget(
              source: Text('OpenStreetMap contributors'),
            ),
          ],
        ),
      ),
    );
  }
}

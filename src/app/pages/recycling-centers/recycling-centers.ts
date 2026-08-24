import { CommonModule } from '@angular/common';
import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import * as L from 'leaflet';

interface RecyclingCenter {
  id: number;
  name: string;
  address: string;
  hours: string;
  wasteTypes: string[];
  lat: number;
  lng: number;
}

@Component({
  selector: 'app-recycling-centers',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './recycling-centers.html',
  styleUrl: './recycling-centers.css'
})
export class RecyclingCenters implements AfterViewInit, OnDestroy {

  private map!: L.Map;
  private markers: L.Marker[] = [];

  centers: RecyclingCenter[] = [
    {
      id: 1,
      name: 'Green Recycling Center',
      address: 'Nasr City, Cairo',
      hours: '9:00 AM - 6:00 PM',
      wasteTypes: ['Paper', 'Plastic', 'Glass'],
      lat: 30.0561,
      lng: 31.3300
    },
    {
      id: 2,
      name: 'Eco Waste Center',
      address: 'New Cairo, Cairo',
      hours: '10:00 AM - 7:00 PM',
      wasteTypes: ['Plastic', 'Metal'],
      lat: 30.0074,
      lng: 31.4913
    },
    {
      id: 3,
      name: 'Clean Earth Center',
      address: 'Heliopolis, Cairo',
      hours: '8:00 AM - 5:00 PM',
      wasteTypes: ['Paper', 'Glass', 'Electronics'],
      lat: 30.0910,
      lng: 31.3230
    },
    {
      id: 4,
      name: 'Green Future Center',
      address: 'Maadi, Cairo',
      hours: '9:00 AM - 5:00 PM',
      wasteTypes: ['Plastic', 'Paper', 'Metal'],
      lat: 29.9602,
      lng: 31.2569
    }
  ];

  constructor(
    private router: Router
  ) {}

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initializeMap();
    });
  }

  initializeMap(): void {
    this.map = L.map('recycling-map').setView(
      [30.0444, 31.2357],
      11
    );

    L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; OpenStreetMap contributors'
      }
    ).addTo(this.map);

    const greenIcon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });

    this.centers.forEach(center => {

      const marker = L.marker(
        [center.lat, center.lng],
        { icon: greenIcon }
      )
        .addTo(this.map)
        .bindPopup(`
          <div class="map-popup">
            <strong>${center.name}</strong>
            <br>
            ${center.address}
            <br>
            <small>${center.hours}</small>
          </div>
        `);

      this.markers.push(marker);
    });
  }

  selectCenter(center: RecyclingCenter): void {

    if (!this.map) {
      return;
    }

    this.map.setView(
      [center.lat, center.lng],
      15
    );

    const index = this.centers.findIndex(
      item => item.id === center.id
    );

    if (index !== -1 && this.markers[index]) {
      this.markers[index].openPopup();
    }
  }

  getDirections(center: RecyclingCenter): void {

    const url =
      `https://www.google.com/maps/dir/?api=1&destination=${center.lat},${center.lng}`;

    window.open(url, '_blank');
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  ngOnDestroy(): void {

    if (this.map) {
      this.map.remove();
    }
  }
}
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-sidebar-menu',
  templateUrl: './sidebar-menu.component.html',
  styleUrls: ['./sidebar-menu.component.scss']
})
export class SidebarMenuComponent implements OnInit {
  userRole: any ; // Initialize as null for clarity

  constructor() { }

  ngOnInit(): void {
    this.userRole = localStorage.getItem('role');
    console.log(" this.userRole", this.userRole)
  }

}

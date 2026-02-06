import { Component } from '@angular/core';
import { MatTabChangeEvent, MatTabsModule } from '@angular/material/tabs';
import { ListModuleComponent } from "../../module/list-module/list-module.component";
@Component({
    selector: 'app-list-category',
    standalone: true,
    templateUrl: './list-category.component.html',
    styleUrl: './list-category.component.scss',
    imports: [MatTabsModule, ListModuleComponent]
})
export class ListCategoryComponent {

}

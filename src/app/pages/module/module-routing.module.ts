import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListModuleComponent } from './list-module/list-module.component';

const routes: Routes = [
  {
    path: '',
    component: ListModuleComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ModuleRoutingModule { }

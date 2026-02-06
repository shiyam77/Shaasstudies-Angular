import { Component } from '@angular/core';
import { MatDialogActions, MatDialogClose, MatDialogContent, MatDialogTitle } from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import { ActivatedRoute } from '@angular/router';
import { QuestionserviceService } from '../question/questionservice.service';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-question-modal',
  standalone: true,
  imports: [MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose,MatButtonModule,CommonModule],
  templateUrl: './question-modal.component.html',
  styleUrl: './question-modal.component.scss'
})
export class QuestionModalComponent {
  Id: any;
  viewdata:any

  constructor(private route: ActivatedRoute, private apiService: QuestionserviceService,) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.Id = params['id']; 
      console.log(this.Id)
      this.apiService.getbyid(this.Id).subscribe(data => {
        this.viewdata = data; // Store the fetched data in a variable
        console.log(" this.viewdata", this.viewdata)
      }, error => {
        console.error('Error fetching item by ID:', error);
      });
    });
  }
}

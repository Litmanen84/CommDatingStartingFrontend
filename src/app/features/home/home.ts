import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TokenLocalStorageService } from '../auth/services/token-local-storage.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  private tokenService = inject(TokenLocalStorageService);
  username: string | null = null;

  ngOnInit() {
    if (this.tokenService.isTokenValid()) {
      console.log(this.username, this.tokenService.isTokenValid())
      this.username = this.tokenService.getUsername();
    }
    else {
      console.log("No, non ho riconosciuto il token")
      this.username = null;
    }      
  }
}


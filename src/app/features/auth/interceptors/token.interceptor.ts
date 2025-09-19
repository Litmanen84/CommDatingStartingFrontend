import { HttpInterceptorFn } from '@angular/common/http';
import { ITokenStored, TokenLocalStorageService } from '../services/token-local-storage.service';
import { inject } from '@angular/core';

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const _tokenStorage: TokenLocalStorageService = inject(TokenLocalStorageService);
  
  // récupérer le user du service AuthService
  const tokenData : ITokenStored | null = _tokenStorage.getToken();

  // vérifier si le user existe
  if (tokenData?.token) {
    // // rajouter le access token du user dans la requête
    // const token = tokenData.accessToken;

    // aggiungere Authorization negli headers
    const requestClone = req.clone({
      headers: req.headers.set('Authorization', 'Bearer ' + tokenData.token),
    });

    // restituire la richiesta clonata
    return next(requestClone);
  }
  return next(req);
};

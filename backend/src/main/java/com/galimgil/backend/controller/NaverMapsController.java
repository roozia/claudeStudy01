package com.galimgil.backend.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

@RestController
@RequestMapping("/api")
public class NaverMapsController {

    private final RestTemplate restTemplate;

    @Value("${naver.client-id}")
    private String naverClientId;

    public NaverMapsController(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @GetMapping("/naver-maps.js")
    public ResponseEntity<String> getNaverMapsJs() {
        String naverSdkUrl = "https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=" + naverClientId;

        try {
            String sdkJs = restTemplate.getForObject(naverSdkUrl, String.class);

            // Preamble: override document.currentScript so the SDK sees the correct ncpKeyId in the src URL
            String preamble = "(function(){"
                    + "var _orig=Object.getOwnPropertyDescriptor(Document.prototype,'currentScript')"
                    + "||Object.getOwnPropertyDescriptor(HTMLDocument.prototype,'currentScript');"
                    + "Object.defineProperty(document,'currentScript',{"
                    + "get:function(){return{src:'" + naverSdkUrl + "'};},"
                    + "configurable:true"
                    + "});"
                    + "setTimeout(function(){"
                    + "if(_orig){Object.defineProperty(document,'currentScript',_orig);}"
                    + "else{try{delete document.currentScript;}catch(e){}}"
                    + "},0);"
                    + "})();\n";

            return ResponseEntity.ok()
                    .header("Content-Type", "application/javascript; charset=UTF-8")
                    .body(preamble + sdkJs);
        } catch (Exception e) {
            String fallback = "console.error('네이버 지도 SDK 로드 실패: " + e.getMessage() + "');";
            return ResponseEntity.internalServerError()
                    .header("Content-Type", "application/javascript; charset=UTF-8")
                    .body(fallback);
        }
    }
}

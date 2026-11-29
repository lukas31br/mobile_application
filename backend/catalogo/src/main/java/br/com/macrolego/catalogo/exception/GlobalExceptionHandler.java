package br.com.macrolego.catalogo.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RecursoNaoEncontradoException.class)
    public ResponseEntity<Map<String, Object>> tratarRecursoNaoEncontrado(RecursoNaoEncontradoException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(criarCorpoErro(HttpStatus.NOT_FOUND, "Recurso não encontrado", ex.getMessage(), null));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> tratarValidacao(MethodArgumentNotValidException ex) {
        Map<String, String> errosCampos = new LinkedHashMap<>();
        for (FieldError fieldError : ex.getBindingResult().getFieldErrors()) {
            errosCampos.put(fieldError.getField(), fieldError.getDefaultMessage());
        }

        String primeiraMensagem = errosCampos.values().stream()
                .findFirst()
                .orElse("Dados inválidos. Verifique os campos informados.");

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(criarCorpoErro(HttpStatus.BAD_REQUEST, "Erro de validação", primeiraMensagem, errosCampos));
    }

    @ExceptionHandler({MethodArgumentTypeMismatchException.class, HttpMessageNotReadableException.class, IllegalArgumentException.class})
    public ResponseEntity<Map<String, Object>> tratarRequisicaoInvalida(Exception ex) {
        String mensagem = "Parâmetro ou formato de dado inválido.";
        if (ex instanceof IllegalArgumentException && ex.getMessage() != null) {
            mensagem = ex.getMessage();
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(criarCorpoErro(HttpStatus.BAD_REQUEST, "Requisição inválida", mensagem, null));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> tratarErroGenerico(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(criarCorpoErro(HttpStatus.INTERNAL_SERVER_ERROR, "Erro interno", "Ocorreu um erro inesperado no servidor.", null));
    }

    private Map<String, Object> criarCorpoErro(HttpStatus status, String erro, String mensagem, Map<String, String> errosCampos) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("timestamp", LocalDateTime.now().toString());
        body.put("status", status.value());
        body.put("erro", erro);
        body.put("mensagem", mensagem);
        if (errosCampos != null && !errosCampos.isEmpty()) {
            body.put("errosCampos", errosCampos);
        }
        return body;
    }
}

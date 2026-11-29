package br.com.macrolego.catalogo.controller;

import br.com.macrolego.catalogo.model.Categoria;
import br.com.macrolego.catalogo.model.Maquina;
import br.com.macrolego.catalogo.service.MaquinaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/maquinas")
@CrossOrigin(origins = "*")
public class MaquinaController {

    private final MaquinaService maquinaService;

    public MaquinaController(MaquinaService maquinaService) {
        this.maquinaService = maquinaService;
    }

    @GetMapping
    public ResponseEntity<List<Maquina>> listarTodas(
            @RequestParam(value = "busca", required = false) String busca,
            @RequestParam(value = "modelo", required = false) String modelo,
            @RequestParam(value = "categoria", required = false) Categoria categoria,
            @RequestParam(value = "apenasPromocao", required = false) Boolean apenasPromocao,
            @RequestParam(value = "apenasDisponiveis", required = false) Boolean apenasDisponiveis,
            @RequestParam(value = "ordenarPor", required = false, defaultValue = "id") String ordenarPor,
            @RequestParam(value = "direcao", required = false, defaultValue = "asc") String direcao) {

        String termoBusca = (busca != null && !busca.isBlank()) ? busca : modelo;
        boolean temFiltros = (termoBusca != null && !termoBusca.isBlank())
                || categoria != null
                || Boolean.TRUE.equals(apenasPromocao)
                || Boolean.TRUE.equals(apenasDisponiveis);

        List<Maquina> resultado = temFiltros
                ? maquinaService.filtrar(termoBusca, categoria, apenasPromocao, apenasDisponiveis, ordenarPor, direcao)
                : maquinaService.listarTodasComOrdenacao(ordenarPor, direcao);

        return ResponseEntity.ok(resultado);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Maquina> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(maquinaService.buscarPorId(id));
    }

    @GetMapping("/categoria/{categoria}")
    public ResponseEntity<List<Maquina>> buscarPorCategoria(
            @PathVariable Categoria categoria,
            @RequestParam(value = "ordenarPor", required = false, defaultValue = "id") String ordenarPor,
            @RequestParam(value = "direcao", required = false, defaultValue = "asc") String direcao) {
        return ResponseEntity.ok(maquinaService.buscarPorCategoria(categoria, ordenarPor, direcao));
    }

    @GetMapping("/categorias")
    public ResponseEntity<Categoria[]> listarCategorias() {
        return ResponseEntity.ok(Categoria.values());
    }

    @PostMapping
    public ResponseEntity<Maquina> cadastrar(@Valid @RequestBody Maquina maquina) {
        Maquina novaMaquina = maquinaService.salvar(maquina);
        return ResponseEntity.status(HttpStatus.CREATED).body(novaMaquina);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Maquina> atualizar(@PathVariable Long id, @Valid @RequestBody Maquina maquinaAtualizada) {
        Maquina maquinaSalva = maquinaService.atualizar(id, maquinaAtualizada);
        return ResponseEntity.ok(maquinaSalva);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        maquinaService.deletarPorId(id);
        return ResponseEntity.noContent().build();
    }
}

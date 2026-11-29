package br.com.macrolego.catalogo.service;

import br.com.macrolego.catalogo.exception.RecursoNaoEncontradoException;
import br.com.macrolego.catalogo.model.Categoria;
import br.com.macrolego.catalogo.model.Maquina;
import br.com.macrolego.catalogo.repository.MaquinaRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.Year;
import java.util.List;
import java.util.Set;

@Service
public class MaquinaService {

    private static final Set<String> CAMPOS_ORDENACAO_PERMITIDOS = Set.of(
            "id", "modelo", "marca", "categoria", "ano", "preco", "promocao", "estoque"
    );

    private final MaquinaRepository maquinaRepository;

    public MaquinaService(MaquinaRepository maquinaRepository) {
        this.maquinaRepository = maquinaRepository;
    }

    public List<Maquina> listarTodas() {
        return maquinaRepository.findAll();
    }

    public List<Maquina> listarTodasComOrdenacao(String campo, String direcao) {
        Sort sort = criarOrdenacao(campo, direcao);
        return maquinaRepository.findAll(sort);
    }

    public Maquina buscarPorId(Long id) {
        return maquinaRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Máquina não encontrada com o ID: " + id));
    }

    public List<Maquina> buscarPorModelo(String modelo) {
        return maquinaRepository.findByModeloContainingIgnoreCase(modelo);
    }

    public List<Maquina> buscarPorCategoria(Categoria categoria, String campo, String direcao) {
        Sort sort = criarOrdenacao(campo, direcao);
        return maquinaRepository.findByCategoria(categoria, sort);
    }

    public List<Maquina> filtrar(String termo,
                                 Categoria categoria,
                                 Boolean apenasPromocao,
                                 Boolean apenasDisponiveis,
                                 String ordenarPor,
                                 String direcao) {
        Sort sort = criarOrdenacao(ordenarPor, direcao);
        String termoLimpo = (termo != null) ? termo.trim() : null;
        Long termoId = parseIdOuNull(termoLimpo);

        return maquinaRepository.buscarComFiltros(
                termoLimpo,
                termoId,
                categoria,
                apenasPromocao,
                apenasDisponiveis,
                sort
        );
    }

    public Maquina salvar(Maquina maquina) {
        validarAno(maquina.getAno());
        aplicarValoresPadrao(maquina);
        return maquinaRepository.save(maquina);
    }

    public Maquina atualizar(Long id, Maquina maquinaAtualizada) {
        validarAno(maquinaAtualizada.getAno());
        Maquina existente = buscarPorId(id);

        existente.setModelo(maquinaAtualizada.getModelo());
        existente.setMarca(maquinaAtualizada.getMarca());
        existente.setCategoria(maquinaAtualizada.getCategoria());
        existente.setAno(maquinaAtualizada.getAno());
        existente.setPreco(maquinaAtualizada.getPreco());
        existente.setPromocao(maquinaAtualizada.getPromocao());
        existente.setEstoque(maquinaAtualizada.getEstoque());
        existente.setImagemUrl(maquinaAtualizada.getImagemUrl());
        existente.setDescricao(maquinaAtualizada.getDescricao());

        aplicarValoresPadrao(existente);
        return maquinaRepository.save(existente);
    }

    public void deletarPorId(Long id) {
        Maquina maquina = buscarPorId(id);
        maquinaRepository.delete(maquina);
    }

    private void validarAno(Integer ano) {
        if (ano != null) {
            int anoMaximo = Year.now().getValue() + 1;
            if (ano > anoMaximo) {
                throw new IllegalArgumentException("O ano não pode ser superior a " + anoMaximo);
            }
        }
    }

    private void aplicarValoresPadrao(Maquina maquina) {
        if (maquina.getPromocao() == null) {
            maquina.setPromocao(0);
        }
        if (maquina.getEstoque() == null) {
            maquina.setEstoque(0);
        }
    }

    private Sort criarOrdenacao(String campo, String direcao) {
        String campoOrdenacao = (campo == null || campo.isBlank()) ? "id" : campo.trim();
        if (!CAMPOS_ORDENACAO_PERMITIDOS.contains(campoOrdenacao)) {
            throw new IllegalArgumentException("Campo de ordenação inválido: " + campoOrdenacao);
        }

        Sort.Direction sortDirection = "desc".equalsIgnoreCase(direcao)
                ? Sort.Direction.DESC
                : Sort.Direction.ASC;

        return Sort.by(sortDirection, campoOrdenacao);
    }

    private Long parseIdOuNull(String termo) {
        if (termo == null || termo.isEmpty()) {
            return null;
        }
        try {
            return Long.parseLong(termo);
        } catch (NumberFormatException e) {
            return null;
        }
    }
}

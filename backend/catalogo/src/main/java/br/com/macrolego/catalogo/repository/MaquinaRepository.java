package br.com.macrolego.catalogo.repository;

import br.com.macrolego.catalogo.model.Categoria;
import br.com.macrolego.catalogo.model.Maquina;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MaquinaRepository extends JpaRepository<Maquina, Long> {
    List<Maquina> findByModeloContainingIgnoreCase(String modelo);

    List<Maquina> findByCategoria(Categoria categoria);

    List<Maquina> findByCategoria(Categoria categoria, Sort sort);

    List<Maquina> findByEstoqueEquals(Integer estoque);

    List<Maquina> findByPromocaoGreaterThan(Integer valor);

    @Query("""
            SELECT m FROM Maquina m
            WHERE (:termo IS NULL OR :termo = '' OR
                   LOWER(m.modelo) LIKE LOWER(CONCAT('%', :termo, '%')) OR
                   LOWER(m.marca) LIKE LOWER(CONCAT('%', :termo, '%')) OR
                   (:termoId IS NOT NULL AND m.id = :termoId))
              AND (:categoria IS NULL OR m.categoria = :categoria)
              AND (:apenasPromocao IS NULL OR :apenasPromocao = false OR m.promocao > 0)
              AND (:apenasDisponiveis IS NULL OR :apenasDisponiveis = false OR m.estoque > 0)
            """)
    List<Maquina> buscarComFiltros(
            @Param("termo") String termo,
            @Param("termoId") Long termoId,
            @Param("categoria") Categoria categoria,
            @Param("apenasPromocao") Boolean apenasPromocao,
            @Param("apenasDisponiveis") Boolean apenasDisponiveis,
            Sort sort);
}
